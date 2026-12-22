import { describe, expect, it } from 'vitest';
import { validateDiagramJson } from './diagramValidation';
import { importIacYaml } from './iacImport';
import { importTerraformHcl, looksLikeTerraformHcl } from './terraformImport';

describe('terraformImport', () => {
  it('detects Terraform HCL syntax cleanly', () => {
    expect(looksLikeTerraformHcl('resource "aws_vpc" "main" {\n  cidr_block = "10.0.0.0/16"\n}')).toBe(true);
    expect(looksLikeTerraformHcl('services:\n  api:\n    image: node:22\n')).toBe(false);
  });

  it('imports AWS Terraform (VPC, subnets, ALB+listener+TG, EC2 count, RDS via subnet group, SQS->Lambda) with strict validation', () => {
    const awsTf = `
# Production AWS architecture
variable "vpc_cidr" {
  default = "10.10.0.0/16"
}

provider "aws" {
  region = "ap-southeast-1"
}

resource "aws_vpc" "main" {
  cidr_block = var.vpc_cidr
  tags = {
    Name = "Prod VPC"
  }
}

resource "aws_subnet" "public_a" {
  vpc_id                  = aws_vpc.main.id
  cidr_block              = "10.10.1.0/24"
  availability_zone       = "ap-southeast-1a"
  map_public_ip_on_launch = true
  tags = {
    Name = "Public Subnet A"
  }
}

resource "aws_subnet" "private_a" {
  vpc_id            = aws_vpc.main.id
  cidr_block        = "10.10.2.0/24"
  availability_zone = "ap-southeast-1a"
  tags = {
    Name = "Private Subnet A"
  }
}

resource "aws_lb" "web" {
  name               = "web-alb"
  load_balancer_type = "application"
  subnets            = [aws_subnet.public_a.id]
}

resource "aws_lb_target_group" "app_tg" {
  name   = "app-tg"
  vpc_id = aws_vpc.main.id
}

resource "aws_lb_listener" "http" {
  load_balancer_arn = aws_lb.web.arn
  default_action {
    target_group_arn = aws_lb_target_group.app_tg.arn
  }
}

resource "aws_instance" "api" {
  count         = 3
  instance_type = "t3.large"
  subnet_id     = aws_subnet.private_a.id
  tags = {
    Name = "API Server"
  }
  # References DB & queue via env/user_data
  user_data = <<-EOF
    DB_HOST=\${aws_db_instance.primary.endpoint}
    SQS_URL=\${aws_sqs_queue.jobs.url}
  EOF
}

resource "aws_lb_target_group_attachment" "api_attach" {
  target_group_arn = aws_lb_target_group.app_tg.arn
  target_id        = aws_instance.api[0].id
}

resource "aws_db_subnet_group" "db_sub" {
  name       = "db-subnets"
  subnet_ids = [aws_subnet.private_a.id]
}

resource "aws_db_instance" "primary" {
  identifier           = "orders-db"
  engine               = "postgres"
  instance_class       = "db.r6g.large"
  db_subnet_group_name = aws_db_subnet_group.db_sub.name
}

resource "aws_sqs_queue" "jobs" {
  name = "order-jobs"
}

resource "aws_lambda_function" "worker" {
  function_name = "job-worker"
  runtime       = "nodejs22.x"
}

resource "aws_lambda_event_source_mapping" "sqs_worker" {
  event_source_arn = aws_sqs_queue.jobs.arn
  function_name    = aws_lambda_function.worker.arn
}
`;

    // Auto-detect via importIacYaml
    const res = importIacYaml(awsTf, { format: 'auto', direction: 'LR' });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.detectedFormat).toBe('terraform');

    const { doc } = res;
    const vpc = doc.groups.find((g) => g.kind === 'vpc');
    const pubSub = doc.groups.find((g) => g.kind === 'subnet-public');
    const privSub = doc.groups.find((g) => g.kind === 'subnet-private');
    expect(vpc).toBeDefined();
    expect(vpc?.meta).toBe('10.10.0.0/16');
    expect(pubSub?.parentId).toBe(vpc?.id);
    expect(privSub?.parentId).toBe(vpc?.id);

    const apiNode = doc.nodes.find((n) => n.label === 'API Server');
    const dbNode = doc.nodes.find((n) => n.label === 'orders-db');
    const albNode = doc.nodes.find((n) => n.label === 'web-alb');
    const sqsNode = doc.nodes.find((n) => n.label === 'order-jobs');
    const lambdaNode = doc.nodes.find((n) => n.label === 'job-worker');
    const clientNode = doc.nodes.find((n) => n.type === 'client');

    expect(apiNode?.stackCount).toBe(3);
    expect(apiNode?.parentId).toBe(privSub?.id);
    expect(dbNode?.parentId).toBe(privSub?.id);
    expect(albNode?.parentId).toBe(pubSub?.id);
    expect(clientNode).toBeDefined();
    expect(sqsNode).toBeDefined();
    expect(lambdaNode).toBeDefined();

    // Glue edges resolved: Client -> ALB -> API -> DB, API -> SQS, SQS -> Lambda (or Lambda -> SQS)
    expect(doc.edges.some((e) => e.sourceId === clientNode?.id && e.targetId === albNode?.id)).toBe(true);
    expect(doc.edges.some((e) => e.sourceId === albNode?.id && e.targetId === apiNode?.id)).toBe(true);
    expect(doc.edges.some((e) => e.sourceId === apiNode?.id && e.targetId === dbNode?.id)).toBe(true);
    expect(
      doc.edges.some(
        (e) =>
          (e.sourceId === sqsNode?.id && e.targetId === lambdaNode?.id) ||
          (e.sourceId === lambdaNode?.id && e.targetId === sqsNode?.id)
      )
    ).toBe(true);

    // Must pass strict validation with 0 errors and 0 warnings
    const val = validateDiagramJson(JSON.stringify(doc));
    expect(val.ok).toBe(true);
    expect(val.errors).toEqual([]);
    expect(val.warnings).toEqual([]);
  });

  it('imports GCP and Azure Terraform resources with containment and strict validation', () => {
    const gcpTf = `
resource "google_compute_network" "vpc" {
  name = "gcp-vpc"
}
resource "google_compute_subnetwork" "app_sub" {
  name          = "app-subnet"
  network       = google_compute_network.vpc.id
  ip_cidr_range = "10.20.0.0/24"
  region        = "asia-southeast2"
}
resource "google_cloud_run_v2_service" "api" {
  name = "billing-api"
  template {
    vpc_access {
      network_interfaces {
        subnetwork = google_compute_subnetwork.app_sub.id
      }
    }
    containers {
      env {
        name  = "DB_CONN"
        value = google_sql_database_instance.pg.connection_name
      }
    }
  }
}
resource "google_sql_database_instance" "pg" {
  name             = "billing-sql"
  database_version = "POSTGRES_16"
}
`;
    const gcpRes = importTerraformHcl(gcpTf, { title: 'GCP Billing' });
    expect(gcpRes.ok).toBe(true);
    if (gcpRes.ok) {
      expect(gcpRes.doc.groups).toHaveLength(2);
      expect(gcpRes.doc.nodes.some((n) => n.type === 'gcp-cloudrun')).toBe(true);
      expect(gcpRes.doc.nodes.some((n) => n.type === 'gcp-cloudsql')).toBe(true);
      const val = validateDiagramJson(JSON.stringify(gcpRes.doc));
      expect(val.ok).toBe(true);
      expect(val.warnings).toEqual([]);
    }

    const azureTf = `
resource "azurerm_resource_group" "rg" {
  name     = "prod-rg"
  location = "southeastasia"
}
resource "azurerm_virtual_network" "vnet" {
  name                = "prod-vnet"
  resource_group_name = azurerm_resource_group.rg.name
  address_space       = ["10.30.0.0/16"]
}
resource "azurerm_subnet" "backend" {
  name                 = "backend-subnet"
  virtual_network_name = azurerm_virtual_network.vnet.name
  address_prefixes     = ["10.30.1.0/24"]
}
resource "azurerm_network_interface" "vm_nic" {
  name = "vm-nic"
  ip_configuration {
    subnet_id = azurerm_subnet.backend.id
  }
}
resource "azurerm_linux_virtual_machine" "app" {
  name                  = "core-vm"
  size                  = "Standard_D4s_v5"
  network_interface_ids = [azurerm_network_interface.vm_nic.id]
  custom_data           = azurerm_key_vault.kv.vault_uri
}
resource "azurerm_key_vault" "kv" {
  name                = "core-vault"
  resource_group_name = azurerm_resource_group.rg.name
}
`;
    const azureRes = importTerraformHcl(azureTf);
    expect(azureRes.ok).toBe(true);
    if (azureRes.ok) {
      const vm = azureRes.doc.nodes.find((n) => n.type === 'azure-vm');
      const subnet = azureRes.doc.groups.find((g) => g.kind === 'subnet-private');
      expect(vm?.parentId).toBe(subnet?.id);
      expect(azureRes.doc.nodes.some((n) => n.type === 'secrets-vault' && n.provider === 'azure')).toBe(true);
      const val = validateDiagramJson(JSON.stringify(azureRes.doc));
      expect(val.ok).toBe(true);
      expect(val.warnings).toEqual([]);
    }
  });

  it('imports Cloudflare Terraform edge stack cleanly', () => {
    const cfTf = `
resource "cloudflare_worker_script" "edge_api" {
  name = "edge-api"
  r2_bucket_binding {
    bucket_name = cloudflare_r2_bucket.assets.name
  }
  d1_database_binding {
    database_id = cloudflare_d1_database.app_db.id
  }
}
resource "cloudflare_r2_bucket" "assets" {
  name = "media-assets"
}
resource "cloudflare_d1_database" "app_db" {
  name = "edge-sqlite"
}
`;
    const res = importIacYaml(cfTf, { format: 'terraform' });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.doc.nodes.some((n) => n.type === 'cf-workers')).toBe(true);
    expect(res.doc.nodes.some((n) => n.type === 'cf-r2')).toBe(true);
    expect(res.doc.nodes.some((n) => n.type === 'cf-d1')).toBe(true);
    expect(res.doc.edges.length).toBeGreaterThanOrEqual(3); // Client -> Worker, Worker -> R2 & D1
    const val = validateDiagramJson(JSON.stringify(res.doc));
    expect(val.ok).toBe(true);
    expect(val.warnings).toEqual([]);
  });
});
