#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
// \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod, mod.exports), cb = null), mod.exports);
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") {
		for (let key of __getOwnPropNames(from)) if (!__hasOwnProp.call(to, key) && key !== except) {
			desc = __getOwnPropDesc(from, key);
			__defProp(to, key, {
				get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
				enumerable: !desc || desc.enumerable
			});
		}
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
// src/data/catalog.ts
const COLOR_THEMES = {
	slate: {
		id: "slate",
		label: "Abu Netral",
		fill: "#ffffff",
		stroke: "#334155",
		iconBg: "#f1f5f9",
		iconColor: "#334155",
		groupFill: "rgba(241, 245, 249, 0.55)",
		groupStroke: "#64748b"
	},
	indigo: {
		id: "indigo",
		label: "Indigo",
		fill: "#eef2ff",
		stroke: "#4338ca",
		iconBg: "#e0e7ff",
		iconColor: "#3730a3",
		groupFill: "rgba(238, 242, 255, 0.48)",
		groupStroke: "#4f46e5"
	},
	sky: {
		id: "sky",
		label: "Biru Cloud",
		fill: "#f0f9ff",
		stroke: "#0369a1",
		iconBg: "#e0f2fe",
		iconColor: "#0369a1",
		groupFill: "rgba(240, 249, 255, 0.52)",
		groupStroke: "#0284c7"
	},
	emerald: {
		id: "emerald",
		label: "Hijau Data",
		fill: "#ecfdf5",
		stroke: "#047857",
		iconBg: "#d1fae5",
		iconColor: "#047857",
		groupFill: "rgba(236, 253, 245, 0.52)",
		groupStroke: "#059669"
	},
	amber: {
		id: "amber",
		label: "Kuning Amber",
		fill: "#fffbeb",
		stroke: "#b45309",
		iconBg: "#fef3c7",
		iconColor: "#b45309",
		groupFill: "rgba(255, 251, 235, 0.55)",
		groupStroke: "#d97706"
	},
	violet: {
		id: "violet",
		label: "Ungu Network",
		fill: "#f5f3ff",
		stroke: "#6d28d9",
		iconBg: "#ede9fe",
		iconColor: "#6d28d9",
		groupFill: "rgba(245, 243, 255, 0.5)",
		groupStroke: "#7c3aed"
	},
	rose: {
		id: "rose",
		label: "Merah Security",
		fill: "#fff1f2",
		stroke: "#be123c",
		iconBg: "#ffe4e6",
		iconColor: "#be123c",
		groupFill: "rgba(255, 241, 242, 0.5)",
		groupStroke: "#e11d48"
	}
};
const COLOR_THEME_LIST = Object.values(COLOR_THEMES);
/**
* Clean 24x24 vector SVG path strings used identically across
* React SVG canvas, standalone SVG export, and HTML5 Canvas 2D PNG export via Path2D.
*/
const ICON_PATHS = {
	client: [
		"M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5Z",
		"M8 21h8",
		"M12 17v4"
	],
	server: [
		"M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5Z",
		"M3 15a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4Z",
		"M7 7h.01",
		"M7 17h.01",
		"M11 7h6",
		"M11 17h6"
	],
	database: [
		"M12 3c-4.4 0-8 1.3-8 3s3.6 3 8 3 8-1.3 8-3-3.6-3-8-3Z",
		"M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6",
		"M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"
	],
	nosql: [
		"M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5Z",
		"M4 9h16",
		"M4 15h16",
		"M10 9v12"
	],
	loadbalancer: [
		"M12 4v5",
		"M12 9L6 15",
		"M12 9l6 6",
		"M12 9v10",
		"M9 4h6",
		"M4 15h4v4H4z",
		"M10 17h4v4h-4z",
		"M16 15h4v4h-4z"
	],
	cache: ["M13 2L4 14h7l-1 8 9-12h-7l1-8Z"],
	queue: [
		"M3 7h12",
		"M3 12h12",
		"M3 17h12",
		"M17 9l4 3-4 3"
	],
	stream: [
		"M3 8c3-3 6 3 9 0s6 3 9 0",
		"M3 14c3-3 6 3 9 0s6 3 9 0",
		"M5 19h14"
	],
	notify: ["M6 8a6 6 0 1 1 12 0c0 4 2 6 2 6H4s2-2 2-6Z", "M10 18a2 2 0 0 0 4 0"],
	storage: [
		"M4 7l8-4 8 4-8 4-8-4Z",
		"M4 12l8 4 8-4",
		"M4 17l8 4 8-4"
	],
	cdn: [
		"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z",
		"M2 12h20",
		"M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z"
	],
	firewall: ["M12 3l8 3.5v5.5c0 4.8-3.4 8.5-8 10-4.6-1.5-8-5.2-8-10V6.5L12 3Z", "M9 12l2 2 4-4"],
	auth: [
		"M5 11a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-8Z",
		"M8 9V7a4 4 0 0 1 8 0v2",
		"M12 14v3"
	],
	dns: [
		"M4 6h16",
		"M4 12h10",
		"M4 18h7",
		"M17 14l4 4",
		"M17 18l4-4"
	],
	compute: [
		"M6 6h12v12H6z",
		"M9 9h6v6H9z",
		"M9 2v4",
		"M15 2v4",
		"M9 18v4",
		"M15 18v4",
		"M2 9h4",
		"M2 15h4",
		"M18 9h4",
		"M18 15h4"
	],
	lambda: [
		"M6 19L12 5l6 14",
		"M9.5 13h5",
		"M4 5h4"
	],
	apigw: [
		"M4 12h4",
		"M16 12h4",
		"M8 6h8v12H8z",
		"M12 6v12",
		"M8 10h8",
		"M8 14h8"
	],
	container: [
		"M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3Z",
		"M12 12l8-4.5",
		"M12 12v9",
		"M12 12L4 7.5"
	],
	k8s: [
		"M12 3l7.5 4.3v8.4L12 20l-7.5-4.3V7.3L12 3Z",
		"M12 8v8",
		"M8.5 10l7 4",
		"M15.5 10l-7 4"
	],
	analytics: [
		"M4 19h16",
		"M7 16v-5",
		"M12 16V7",
		"M17 16v-8"
	],
	config: [
		"M6 4h9l4 4v12H6V4Z",
		"M14 4v4h5",
		"M9 12h6",
		"M9 16h4"
	],
	volume: [
		"M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z",
		"M8 12h4",
		"M16 12h.01"
	]
};
const ICON_LABELS = {
	client: "Client",
	server: "Server",
	database: "SQL DB",
	nosql: "NoSQL",
	loadbalancer: "Balancer",
	cache: "Cache",
	queue: "Queue",
	stream: "Stream",
	notify: "Notify",
	storage: "Storage",
	cdn: "CDN / Globe",
	firewall: "Firewall",
	auth: "Auth / Key",
	dns: "DNS",
	compute: "Compute",
	lambda: "Serverless",
	apigw: "Gateway",
	container: "Container",
	k8s: "Kubernetes",
	analytics: "Analytics",
	config: "Config",
	volume: "Volume"
};
const CATALOG_GROUPS = [
	{
		kind: "vpc",
		label: "VPC Network",
		defaultMeta: "10.0.0.0/16",
		colorTheme: "indigo",
		defaultWidth: 520,
		defaultHeight: 340
	},
	{
		kind: "subnet-public",
		label: "Public Subnet",
		defaultMeta: "10.0.1.0/24",
		colorTheme: "sky",
		defaultWidth: 320,
		defaultHeight: 220
	},
	{
		kind: "subnet-private",
		label: "Private Subnet",
		defaultMeta: "10.0.2.0/24",
		colorTheme: "emerald",
		defaultWidth: 320,
		defaultHeight: 220
	},
	{
		kind: "cluster",
		label: "K8s Cluster",
		defaultMeta: "us-east-1",
		colorTheme: "violet",
		defaultWidth: 460,
		defaultHeight: 300
	}
];
const CATALOG_COMPONENTS = [
	{
		id: "client",
		label: "Client / Web",
		defaultSublabel: "HTTPS Browser",
		provider: "generic",
		category: "network",
		colorTheme: "slate",
		iconKey: "client"
	},
	{
		id: "load-balancer",
		label: "Load Balancer",
		defaultSublabel: "L7 HTTP/S",
		provider: "generic",
		category: "network",
		colorTheme: "violet",
		iconKey: "loadbalancer"
	},
	{
		id: "server",
		label: "App Server",
		defaultSublabel: "Node / Go API",
		provider: "generic",
		category: "compute",
		colorTheme: "sky",
		iconKey: "server"
	},
	{
		id: "database",
		label: "Database SQL",
		defaultSublabel: "PostgreSQL 16",
		provider: "generic",
		category: "data",
		colorTheme: "emerald",
		iconKey: "database"
	},
	{
		id: "cache",
		label: "Redis Cache",
		defaultSublabel: "In-Memory",
		provider: "generic",
		category: "data",
		colorTheme: "rose",
		iconKey: "cache"
	},
	{
		id: "queue",
		label: "Message Queue",
		defaultSublabel: "Kafka / RabbitMQ",
		provider: "generic",
		category: "data",
		colorTheme: "amber",
		iconKey: "queue"
	},
	{
		id: "storage",
		label: "Object Storage",
		defaultSublabel: "Media & Backup",
		provider: "generic",
		category: "storage",
		colorTheme: "amber",
		iconKey: "storage"
	},
	{
		id: "cdn",
		label: "CDN Edge",
		defaultSublabel: "Static Assets",
		provider: "generic",
		category: "network",
		colorTheme: "violet",
		iconKey: "cdn"
	},
	{
		id: "firewall",
		label: "WAF / Firewall",
		defaultSublabel: "DDoS & Rules",
		provider: "generic",
		category: "security",
		colorTheme: "rose",
		iconKey: "firewall"
	},
	{
		id: "dns",
		label: "DNS Resolver",
		defaultSublabel: "A / CNAME",
		provider: "generic",
		category: "network",
		colorTheme: "slate",
		iconKey: "dns"
	},
	{
		id: "aws-ec2",
		label: "AWS EC2",
		defaultSublabel: "t3.medium",
		provider: "aws",
		category: "compute",
		colorTheme: "amber",
		iconKey: "compute"
	},
	{
		id: "aws-lambda",
		label: "AWS Lambda",
		defaultSublabel: "Serverless Fn",
		provider: "aws",
		category: "compute",
		colorTheme: "amber",
		iconKey: "lambda"
	},
	{
		id: "aws-ecs",
		label: "Amazon ECS",
		defaultSublabel: "Fargate Task",
		provider: "aws",
		category: "compute",
		colorTheme: "amber",
		iconKey: "container"
	},
	{
		id: "aws-eks",
		label: "Amazon EKS",
		defaultSublabel: "Managed K8s",
		provider: "aws",
		category: "compute",
		colorTheme: "amber",
		iconKey: "k8s"
	},
	{
		id: "aws-apigw",
		label: "API Gateway",
		defaultSublabel: "REST / WS",
		provider: "aws",
		category: "network",
		colorTheme: "violet",
		iconKey: "apigw"
	},
	{
		id: "aws-cloudfront",
		label: "CloudFront",
		defaultSublabel: "Edge CDN",
		provider: "aws",
		category: "network",
		colorTheme: "violet",
		iconKey: "cdn"
	},
	{
		id: "aws-route53",
		label: "Route 53",
		defaultSublabel: "Geo / Failover DNS",
		provider: "aws",
		category: "network",
		colorTheme: "violet",
		iconKey: "dns"
	},
	{
		id: "aws-s3",
		label: "Amazon S3",
		defaultSublabel: "Bucket Storage",
		provider: "aws",
		category: "storage",
		colorTheme: "emerald",
		iconKey: "storage"
	},
	{
		id: "aws-rds",
		label: "Amazon RDS",
		defaultSublabel: "Multi-AZ DB",
		provider: "aws",
		category: "data",
		colorTheme: "indigo",
		iconKey: "database"
	},
	{
		id: "aws-dynamodb",
		label: "DynamoDB",
		defaultSublabel: "NoSQL Key-Value",
		provider: "aws",
		category: "data",
		colorTheme: "indigo",
		iconKey: "nosql"
	},
	{
		id: "aws-elasticache",
		label: "ElastiCache",
		defaultSublabel: "Managed Redis",
		provider: "aws",
		category: "data",
		colorTheme: "rose",
		iconKey: "cache"
	},
	{
		id: "aws-sqs",
		label: "Amazon SQS",
		defaultSublabel: "Async Queue",
		provider: "aws",
		category: "data",
		colorTheme: "rose",
		iconKey: "queue"
	},
	{
		id: "aws-sns",
		label: "Amazon SNS",
		defaultSublabel: "Pub/Sub Topic",
		provider: "aws",
		category: "data",
		colorTheme: "rose",
		iconKey: "notify"
	},
	{
		id: "aws-kinesis",
		label: "Kinesis Stream",
		defaultSublabel: "Real-time Stream",
		provider: "aws",
		category: "data",
		colorTheme: "violet",
		iconKey: "stream"
	},
	{
		id: "aws-cognito",
		label: "Cognito",
		defaultSublabel: "OIDC / JWT Auth",
		provider: "aws",
		category: "security",
		colorTheme: "rose",
		iconKey: "auth"
	},
	{
		id: "gcp-cloudrun",
		label: "Cloud Run",
		defaultSublabel: "Container App",
		provider: "gcp",
		category: "compute",
		colorTheme: "sky",
		iconKey: "container"
	},
	{
		id: "gcp-functions",
		label: "Cloud Functions",
		defaultSublabel: "Event Trigger",
		provider: "gcp",
		category: "compute",
		colorTheme: "sky",
		iconKey: "lambda"
	},
	{
		id: "gcp-gke",
		label: "Google GKE",
		defaultSublabel: "Managed K8s",
		provider: "gcp",
		category: "compute",
		colorTheme: "sky",
		iconKey: "k8s"
	},
	{
		id: "gcp-lb",
		label: "Cloud Load Bal",
		defaultSublabel: "Global Anycast",
		provider: "gcp",
		category: "network",
		colorTheme: "violet",
		iconKey: "loadbalancer"
	},
	{
		id: "gcp-armor",
		label: "Cloud Armor",
		defaultSublabel: "Edge WAF",
		provider: "gcp",
		category: "security",
		colorTheme: "rose",
		iconKey: "firewall"
	},
	{
		id: "gcp-cloudsql",
		label: "Cloud SQL",
		defaultSublabel: "Managed Postgres",
		provider: "gcp",
		category: "data",
		colorTheme: "indigo",
		iconKey: "database"
	},
	{
		id: "gcp-memorystore",
		label: "Memorystore",
		defaultSublabel: "Managed Redis",
		provider: "gcp",
		category: "data",
		colorTheme: "rose",
		iconKey: "cache"
	},
	{
		id: "gcp-gcs",
		label: "Cloud Storage",
		defaultSublabel: "GCS Bucket",
		provider: "gcp",
		category: "storage",
		colorTheme: "emerald",
		iconKey: "storage"
	},
	{
		id: "gcp-bigquery",
		label: "BigQuery",
		defaultSublabel: "Data Warehouse",
		provider: "gcp",
		category: "data",
		colorTheme: "sky",
		iconKey: "analytics"
	},
	{
		id: "gcp-pubsub",
		label: "Pub/Sub",
		defaultSublabel: "Event Stream",
		provider: "gcp",
		category: "data",
		colorTheme: "amber",
		iconKey: "queue"
	},
	{
		id: "azure-vm",
		label: "Azure VM",
		defaultSublabel: "Standard_D2s_v5",
		provider: "azure",
		category: "compute",
		colorTheme: "sky",
		iconKey: "compute"
	},
	{
		id: "azure-functions",
		label: "Azure Functions",
		defaultSublabel: "Serverless Fn",
		provider: "azure",
		category: "compute",
		colorTheme: "amber",
		iconKey: "lambda"
	},
	{
		id: "azure-aks",
		label: "Azure AKS",
		defaultSublabel: "Managed K8s",
		provider: "azure",
		category: "compute",
		colorTheme: "indigo",
		iconKey: "k8s"
	},
	{
		id: "azure-frontdoor",
		label: "Front Door",
		defaultSublabel: "Global CDN + WAF",
		provider: "azure",
		category: "network",
		colorTheme: "violet",
		iconKey: "cdn"
	},
	{
		id: "azure-blob",
		label: "Blob Storage",
		defaultSublabel: "Hot / Archive",
		provider: "azure",
		category: "storage",
		colorTheme: "emerald",
		iconKey: "storage"
	},
	{
		id: "azure-cosmos",
		label: "Cosmos DB",
		defaultSublabel: "Multi-Region NoSQL",
		provider: "azure",
		category: "data",
		colorTheme: "indigo",
		iconKey: "nosql"
	},
	{
		id: "azure-sql",
		label: "Azure SQL DB",
		defaultSublabel: "Managed SQL",
		provider: "azure",
		category: "data",
		colorTheme: "sky",
		iconKey: "database"
	},
	{
		id: "azure-servicebus",
		label: "Service Bus",
		defaultSublabel: "Enterprise Queue",
		provider: "azure",
		category: "data",
		colorTheme: "amber",
		iconKey: "queue"
	},
	{
		id: "k8s-ingress",
		label: "K8s Ingress",
		defaultSublabel: "NGINX Controller",
		provider: "k8s",
		category: "network",
		colorTheme: "violet",
		iconKey: "apigw"
	},
	{
		id: "k8s-service",
		label: "K8s Service",
		defaultSublabel: "ClusterIP",
		provider: "k8s",
		category: "network",
		colorTheme: "indigo",
		iconKey: "loadbalancer"
	},
	{
		id: "k8s-pod",
		label: "K8s Pod",
		defaultSublabel: "Replica x3",
		provider: "k8s",
		category: "compute",
		colorTheme: "sky",
		iconKey: "container"
	},
	{
		id: "k8s-config",
		label: "ConfigMap",
		defaultSublabel: "Env & Secret",
		provider: "k8s",
		category: "security",
		colorTheme: "slate",
		iconKey: "config"
	},
	{
		id: "k8s-pvc",
		label: "Persistent Vol",
		defaultSublabel: "SSD 100GB",
		provider: "k8s",
		category: "storage",
		colorTheme: "emerald",
		iconKey: "volume"
	}
];
// src/data/templates.ts
const ARCHITECTURE_TEMPLATES = [
	{
		id: "three-tier",
		name: "3-Tier Web App",
		description: "Client, CDN, Load Balancer, VPC Public/Private Subnet, App Servers & DB",
		build: () => ({
			version: 2,
			title: "3-Tier Web Architecture",
			updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
			groups: [
				{
					id: "grp-vpc-main",
					kind: "vpc",
					label: "Production VPC",
					meta: "10.0.0.0/16 · ap-southeast-1",
					x: 420,
					y: 70,
					width: 680,
					height: 460,
					colorTheme: "indigo",
					seed: 1011
				},
				{
					id: "grp-pub-sub",
					kind: "subnet-public",
					label: "Public Subnet",
					meta: "10.0.1.0/24",
					x: 450,
					y: 120,
					width: 240,
					height: 380,
					colorTheme: "sky",
					seed: 1012,
					parentId: "grp-vpc-main"
				},
				{
					id: "grp-priv-sub",
					kind: "subnet-private",
					label: "Private Subnet",
					meta: "10.0.2.0/24",
					x: 740,
					y: 120,
					width: 330,
					height: 380,
					colorTheme: "emerald",
					seed: 1013,
					parentId: "grp-vpc-main"
				}
			],
			nodes: [
				{
					id: "node-client",
					type: "client",
					provider: "generic",
					label: "Web / Mobile Client",
					sublabel: "HTTPS Users",
					iconKey: "client",
					x: 40,
					y: 250,
					width: 184,
					height: 76,
					colorTheme: "slate",
					seed: 2001
				},
				{
					id: "node-cdn",
					type: "aws-cloudfront",
					provider: "aws",
					label: "CloudFront CDN",
					sublabel: "WAF + Edge Cache",
					iconKey: "cdn",
					x: 220,
					y: 110,
					width: 184,
					height: 76,
					colorTheme: "violet",
					seed: 2002
				},
				{
					id: "node-lb",
					type: "load-balancer",
					provider: "generic",
					label: "Load Balancer",
					sublabel: "ALB Port 443",
					iconKey: "loadbalancer",
					x: 486,
					y: 250,
					width: 184,
					height: 76,
					colorTheme: "violet",
					seed: 2003,
					parentId: "grp-pub-sub"
				},
				{
					id: "node-app-1",
					type: "aws-ec2",
					provider: "aws",
					label: "API Server A",
					sublabel: "EC2 t3.medium",
					iconKey: "compute",
					x: 780,
					y: 160,
					width: 184,
					height: 76,
					colorTheme: "amber",
					seed: 2004,
					parentId: "grp-priv-sub"
				},
				{
					id: "node-app-2",
					type: "aws-ec2",
					provider: "aws",
					label: "API Server B",
					sublabel: "EC2 t3.medium",
					iconKey: "compute",
					x: 780,
					y: 270,
					width: 184,
					height: 76,
					colorTheme: "amber",
					seed: 2005,
					parentId: "grp-priv-sub"
				},
				{
					id: "node-db",
					type: "aws-rds",
					provider: "aws",
					label: "Primary RDS DB",
					sublabel: "PostgreSQL 16",
					iconKey: "database",
					x: 780,
					y: 390,
					width: 184,
					height: 76,
					colorTheme: "emerald",
					seed: 2006,
					parentId: "grp-priv-sub"
				},
				{
					id: "node-cache",
					type: "cache",
					provider: "generic",
					label: "Redis Cache",
					sublabel: "Session & Query",
					iconKey: "cache",
					x: 1140,
					y: 210,
					width: 184,
					height: 76,
					colorTheme: "rose",
					seed: 2007
				},
				{
					id: "node-s3",
					type: "aws-s3",
					provider: "aws",
					label: "Amazon S3",
					sublabel: "Static & Uploads",
					iconKey: "storage",
					x: 486,
					y: 138,
					width: 184,
					height: 76,
					colorTheme: "amber",
					seed: 2008,
					parentId: "grp-pub-sub"
				}
			],
			texts: [],
			edges: [
				{
					id: "edge-1",
					sourceId: "node-client",
					sourceAnchor: "top",
					targetId: "node-cdn",
					targetAnchor: "left",
					label: "Static Assets",
					lineStyle: "solid",
					routing: "curved",
					arrowHead: "end",
					colorTheme: "slate",
					seed: 3001
				},
				{
					id: "edge-2",
					sourceId: "node-cdn",
					sourceAnchor: "right",
					targetId: "node-s3",
					targetAnchor: "left",
					label: "Origin Fetch",
					lineStyle: "dashed",
					routing: "curved",
					arrowHead: "end",
					colorTheme: "violet",
					seed: 3002
				},
				{
					id: "edge-3",
					sourceId: "node-client",
					sourceAnchor: "right",
					targetId: "node-lb",
					targetAnchor: "left",
					label: "HTTPS / API",
					lineStyle: "solid",
					routing: "straight",
					arrowHead: "end",
					colorTheme: "indigo",
					seed: 3003
				},
				{
					id: "edge-4",
					sourceId: "node-lb",
					sourceAnchor: "right",
					targetId: "node-app-1",
					targetAnchor: "left",
					label: "HTTP",
					lineStyle: "solid",
					routing: "curved",
					arrowHead: "end",
					colorTheme: "sky",
					seed: 3004
				},
				{
					id: "edge-5",
					sourceId: "node-lb",
					sourceAnchor: "right",
					targetId: "node-app-2",
					targetAnchor: "left",
					label: "HTTP",
					lineStyle: "solid",
					routing: "curved",
					arrowHead: "end",
					colorTheme: "sky",
					seed: 3005
				},
				{
					id: "edge-6",
					sourceId: "node-app-2",
					sourceAnchor: "bottom",
					targetId: "node-db",
					targetAnchor: "top",
					label: "TCP 5432",
					lineStyle: "solid",
					routing: "straight",
					arrowHead: "both",
					colorTheme: "emerald",
					seed: 3006
				},
				{
					id: "edge-7",
					sourceId: "node-app-1",
					sourceAnchor: "right",
					targetId: "node-cache",
					targetAnchor: "left",
					label: "Redis 6379",
					lineStyle: "dashed",
					routing: "curved",
					arrowHead: "both",
					colorTheme: "rose",
					seed: 3007
				}
			]
		})
	},
	{
		id: "microservices-k8s",
		name: "Microservices K8s",
		description: "API Gateway, Kubernetes Cluster (Ingress + Services), Pub/Sub & Managed DB",
		build: () => ({
			version: 2,
			title: "Kubernetes Microservices",
			updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
			groups: [{
				id: "grp-k8s",
				kind: "cluster",
				label: "GKE Production Cluster",
				meta: "Kubernetes 1.30 · asia-southeast2",
				x: 420,
				y: 80,
				width: 520,
				height: 410,
				colorTheme: "violet",
				seed: 4001
			}],
			nodes: [
				{
					id: "ms-client",
					type: "client",
					provider: "generic",
					label: "Client Apps",
					sublabel: "Web / iOS / Android",
					iconKey: "client",
					x: 40,
					y: 240,
					width: 184,
					height: 76,
					colorTheme: "slate",
					seed: 4101
				},
				{
					id: "ms-waf",
					type: "firewall",
					provider: "generic",
					label: "Cloud Armor WAF",
					sublabel: "Rate Limit & TLS",
					iconKey: "firewall",
					x: 230,
					y: 240,
					width: 184,
					height: 76,
					colorTheme: "rose",
					seed: 4102
				},
				{
					id: "ms-ingress",
					type: "k8s-ingress",
					provider: "k8s",
					label: "K8s Ingress",
					sublabel: "NGINX Gateway",
					iconKey: "apigw",
					x: 455,
					y: 240,
					width: 184,
					height: 76,
					colorTheme: "violet",
					seed: 4103,
					parentId: "grp-k8s"
				},
				{
					id: "ms-auth",
					type: "k8s-pod",
					provider: "k8s",
					label: "Auth Service",
					sublabel: "Pod x3 · JWT",
					iconKey: "container",
					x: 720,
					y: 120,
					width: 184,
					height: 76,
					colorTheme: "sky",
					seed: 4104,
					parentId: "grp-k8s"
				},
				{
					id: "ms-order",
					type: "k8s-pod",
					provider: "k8s",
					label: "Order Service",
					sublabel: "Pod x4 · gRPC",
					iconKey: "container",
					x: 720,
					y: 240,
					width: 184,
					height: 76,
					colorTheme: "sky",
					seed: 4105,
					parentId: "grp-k8s"
				},
				{
					id: "ms-payment",
					type: "k8s-pod",
					provider: "k8s",
					label: "Payment Worker",
					sublabel: "Pod x2 · Async",
					iconKey: "container",
					x: 720,
					y: 365,
					width: 184,
					height: 76,
					colorTheme: "indigo",
					seed: 4106,
					parentId: "grp-k8s"
				},
				{
					id: "ms-pubsub",
					type: "gcp-pubsub",
					provider: "gcp",
					label: "Cloud Pub/Sub",
					sublabel: "order.events",
					iconKey: "queue",
					x: 1e3,
					y: 300,
					width: 184,
					height: 76,
					colorTheme: "amber",
					seed: 4107
				},
				{
					id: "ms-sql",
					type: "gcp-cloudsql",
					provider: "gcp",
					label: "Cloud SQL",
					sublabel: "HA PostgreSQL",
					iconKey: "database",
					x: 1e3,
					y: 160,
					width: 184,
					height: 76,
					colorTheme: "emerald",
					seed: 4108
				}
			],
			texts: [],
			edges: [
				{
					id: "ms-e1",
					sourceId: "ms-client",
					sourceAnchor: "right",
					targetId: "ms-waf",
					targetAnchor: "left",
					label: "HTTPS",
					lineStyle: "solid",
					routing: "straight",
					arrowHead: "end",
					colorTheme: "slate",
					seed: 4201
				},
				{
					id: "ms-e2",
					sourceId: "ms-waf",
					sourceAnchor: "right",
					targetId: "ms-ingress",
					targetAnchor: "left",
					label: "mTLS",
					lineStyle: "solid",
					routing: "straight",
					arrowHead: "end",
					colorTheme: "rose",
					seed: 4202
				},
				{
					id: "ms-e3",
					sourceId: "ms-ingress",
					sourceAnchor: "right",
					targetId: "ms-auth",
					targetAnchor: "left",
					label: "/auth",
					lineStyle: "solid",
					routing: "curved",
					arrowHead: "end",
					colorTheme: "violet",
					seed: 4203
				},
				{
					id: "ms-e4",
					sourceId: "ms-ingress",
					sourceAnchor: "right",
					targetId: "ms-order",
					targetAnchor: "left",
					label: "/orders",
					lineStyle: "solid",
					routing: "straight",
					arrowHead: "end",
					colorTheme: "violet",
					seed: 4204
				},
				{
					id: "ms-e5",
					sourceId: "ms-order",
					sourceAnchor: "right",
					targetId: "ms-sql",
					targetAnchor: "left",
					label: "SQL Pool",
					lineStyle: "solid",
					routing: "curved",
					arrowHead: "both",
					colorTheme: "emerald",
					seed: 4205
				},
				{
					id: "ms-e6",
					sourceId: "ms-order",
					sourceAnchor: "right",
					targetId: "ms-pubsub",
					targetAnchor: "left",
					label: "Publish",
					lineStyle: "dashed",
					routing: "curved",
					arrowHead: "end",
					colorTheme: "amber",
					seed: 4206
				},
				{
					id: "ms-e7",
					sourceId: "ms-pubsub",
					sourceAnchor: "bottom",
					targetId: "ms-payment",
					targetAnchor: "right",
					label: "Subscribe",
					lineStyle: "dashed",
					routing: "curved",
					arrowHead: "end",
					colorTheme: "indigo",
					seed: 4207
				}
			]
		})
	},
	{
		id: "serverless-pipeline",
		name: "Serverless Cloud Pipeline",
		description: "API Gateway, Lambda / Cloud Run, Queue, Object Storage & Data Warehouse",
		build: () => ({
			version: 2,
			title: "Serverless Event Pipeline",
			updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
			groups: [{
				id: "sv-grp-1",
				kind: "vpc",
				label: "Serverless Ingestion",
				meta: "Auto-Scaling Managed Services",
				x: 270,
				y: 100,
				width: 720,
				height: 320,
				colorTheme: "amber",
				seed: 5001
			}],
			nodes: [
				{
					id: "sv-client",
					type: "client",
					provider: "generic",
					label: "Producer / Webhook",
					sublabel: "JSON Payload",
					iconKey: "client",
					x: 50,
					y: 220,
					width: 184,
					height: 76,
					colorTheme: "slate",
					seed: 5101
				},
				{
					id: "sv-apigw",
					type: "aws-apigw",
					provider: "aws",
					label: "API Gateway",
					sublabel: "POST /events",
					iconKey: "apigw",
					x: 300,
					y: 220,
					width: 184,
					height: 76,
					colorTheme: "violet",
					seed: 5102,
					parentId: "sv-grp-1"
				},
				{
					id: "sv-lambda",
					type: "aws-lambda",
					provider: "aws",
					label: "Ingest Lambda",
					sublabel: "Validate & Enrich",
					iconKey: "lambda",
					x: 540,
					y: 150,
					width: 184,
					height: 76,
					colorTheme: "amber",
					seed: 5103,
					parentId: "sv-grp-1"
				},
				{
					id: "sv-sqs",
					type: "aws-sqs",
					provider: "aws",
					label: "SQS Buffer",
					sublabel: "DLQ Enabled",
					iconKey: "queue",
					x: 540,
					y: 295,
					width: 184,
					height: 76,
					colorTheme: "rose",
					seed: 5104,
					parentId: "sv-grp-1"
				},
				{
					id: "sv-s3",
					type: "aws-s3",
					provider: "aws",
					label: "Raw Data Lake",
					sublabel: "S3 Parquet",
					iconKey: "storage",
					x: 785,
					y: 150,
					width: 184,
					height: 76,
					colorTheme: "emerald",
					seed: 5105,
					parentId: "sv-grp-1"
				},
				{
					id: "sv-bq",
					type: "gcp-bigquery",
					provider: "gcp",
					label: "BigQuery DW",
					sublabel: "BI Analytics",
					iconKey: "analytics",
					x: 785,
					y: 295,
					width: 184,
					height: 76,
					colorTheme: "sky",
					seed: 5106,
					parentId: "sv-grp-1"
				}
			],
			texts: [],
			edges: [
				{
					id: "sv-e1",
					sourceId: "sv-client",
					sourceAnchor: "right",
					targetId: "sv-apigw",
					targetAnchor: "left",
					label: "HTTPS",
					lineStyle: "solid",
					routing: "straight",
					arrowHead: "end",
					colorTheme: "slate",
					seed: 5201
				},
				{
					id: "sv-e2",
					sourceId: "sv-apigw",
					sourceAnchor: "right",
					targetId: "sv-lambda",
					targetAnchor: "left",
					label: "Invoke",
					lineStyle: "solid",
					routing: "curved",
					arrowHead: "end",
					colorTheme: "amber",
					seed: 5202
				},
				{
					id: "sv-e3",
					sourceId: "sv-lambda",
					sourceAnchor: "right",
					targetId: "sv-s3",
					targetAnchor: "left",
					label: "PutObject",
					lineStyle: "solid",
					routing: "straight",
					arrowHead: "end",
					colorTheme: "emerald",
					seed: 5203
				},
				{
					id: "sv-e4",
					sourceId: "sv-lambda",
					sourceAnchor: "bottom",
					targetId: "sv-sqs",
					targetAnchor: "top",
					label: "Enqueue",
					lineStyle: "dashed",
					routing: "straight",
					arrowHead: "end",
					colorTheme: "rose",
					seed: 5204
				},
				{
					id: "sv-e5",
					sourceId: "sv-sqs",
					sourceAnchor: "right",
					targetId: "sv-bq",
					targetAnchor: "left",
					label: "Batch Load",
					lineStyle: "dashed",
					routing: "straight",
					arrowHead: "end",
					colorTheme: "sky",
					seed: 5205
				}
			]
		})
	},
	{
		id: "event-driven",
		name: "Event-Driven Streaming",
		description: "API Gateway, Kafka / Kinesis Stream, Async Consumers, NoSQL & Notifikasi",
		build: () => ({
			version: 2,
			title: "Event-Driven Architecture",
			updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
			groups: [{
				id: "ed-grp",
				kind: "vpc",
				label: "Event Mesh",
				meta: "Async Domain Events",
				x: 280,
				y: 80,
				width: 720,
				height: 380,
				colorTheme: "violet",
				seed: 6001
			}],
			nodes: [
				{
					id: "ed-client",
					type: "client",
					provider: "generic",
					label: "Web / Mobile",
					sublabel: "REST & WebSocket",
					iconKey: "client",
					x: 40,
					y: 220,
					width: 184,
					height: 76,
					colorTheme: "slate",
					seed: 6101
				},
				{
					id: "ed-gw",
					type: "aws-apigw",
					provider: "aws",
					label: "Event Gateway",
					sublabel: "Auth + Rate Limit",
					iconKey: "apigw",
					x: 310,
					y: 220,
					width: 184,
					height: 76,
					colorTheme: "violet",
					seed: 6102,
					parentId: "ed-grp"
				},
				{
					id: "ed-stream",
					type: "aws-kinesis",
					provider: "aws",
					label: "Event Stream",
					sublabel: "Kafka / Kinesis",
					iconKey: "stream",
					x: 550,
					y: 220,
					width: 184,
					height: 76,
					colorTheme: "amber",
					seed: 6103,
					parentId: "ed-grp"
				},
				{
					id: "ed-worker",
					type: "aws-ecs",
					provider: "aws",
					label: "Order Consumer",
					sublabel: "Fargate Workers",
					iconKey: "container",
					x: 790,
					y: 120,
					width: 184,
					height: 76,
					colorTheme: "sky",
					seed: 6104,
					parentId: "ed-grp"
				},
				{
					id: "ed-nosql",
					type: "aws-dynamodb",
					provider: "aws",
					label: "DynamoDB State",
					sublabel: "Event Store",
					iconKey: "nosql",
					x: 790,
					y: 240,
					width: 184,
					height: 76,
					colorTheme: "indigo",
					seed: 6105,
					parentId: "ed-grp"
				},
				{
					id: "ed-sns",
					type: "aws-sns",
					provider: "aws",
					label: "Notification SNS",
					sublabel: "Push / Email / SMS",
					iconKey: "notify",
					x: 790,
					y: 350,
					width: 184,
					height: 76,
					colorTheme: "rose",
					seed: 6106,
					parentId: "ed-grp"
				}
			],
			texts: [{
				id: "ed-note",
				text: "At-least-once delivery\ndengan idempotency key",
				variant: "note",
				x: 540,
				y: 110,
				width: 190,
				height: 68,
				colorTheme: "amber",
				seed: 6301,
				parentId: "ed-grp"
			}],
			edges: [
				{
					id: "ed-e1",
					sourceId: "ed-client",
					sourceAnchor: "right",
					targetId: "ed-gw",
					targetAnchor: "left",
					label: "HTTPS",
					lineStyle: "solid",
					routing: "orthogonal",
					arrowHead: "end",
					colorTheme: "slate",
					seed: 6201
				},
				{
					id: "ed-e2",
					sourceId: "ed-gw",
					sourceAnchor: "right",
					targetId: "ed-stream",
					targetAnchor: "left",
					label: "Produce",
					lineStyle: "solid",
					routing: "orthogonal",
					arrowHead: "end",
					colorTheme: "amber",
					seed: 6202
				},
				{
					id: "ed-e3",
					sourceId: "ed-stream",
					sourceAnchor: "right",
					targetId: "ed-worker",
					targetAnchor: "left",
					label: "Consume",
					lineStyle: "dashed",
					routing: "orthogonal",
					arrowHead: "end",
					colorTheme: "sky",
					seed: 6203
				},
				{
					id: "ed-e4",
					sourceId: "ed-worker",
					sourceAnchor: "bottom",
					targetId: "ed-nosql",
					targetAnchor: "top",
					label: "Write",
					lineStyle: "solid",
					routing: "straight",
					arrowHead: "end",
					colorTheme: "indigo",
					seed: 6204
				},
				{
					id: "ed-e5",
					sourceId: "ed-stream",
					sourceAnchor: "bottom",
					targetId: "ed-sns",
					targetAnchor: "left",
					label: "Fan-out",
					lineStyle: "dashed",
					routing: "orthogonal",
					arrowHead: "end",
					colorTheme: "rose",
					seed: 6205
				}
			]
		})
	},
	{
		id: "multi-region-ha",
		name: "Multi-Region Active-Active",
		description: "Global DNS & Edge WAF, Region A & B VPC dengan Replikasi Database Lintas Region",
		build: () => ({
			version: 2,
			title: "Multi-Region Active-Active HA",
			updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
			groups: [{
				id: "mr-reg-a",
				kind: "vpc",
				label: "Region A (Singapore)",
				meta: "ap-southeast-1 · Primary",
				x: 540,
				y: 60,
				width: 510,
				height: 210,
				colorTheme: "indigo",
				seed: 7001
			}, {
				id: "mr-reg-b",
				kind: "vpc",
				label: "Region B (Tokyo)",
				meta: "ap-northeast-1 · Active",
				x: 540,
				y: 310,
				width: 510,
				height: 210,
				colorTheme: "sky",
				seed: 7002
			}],
			nodes: [
				{
					id: "mr-dns",
					type: "aws-route53",
					provider: "aws",
					label: "Global DNS",
					sublabel: "Latency Routing",
					iconKey: "dns",
					x: 40,
					y: 230,
					width: 184,
					height: 76,
					colorTheme: "violet",
					seed: 7101
				},
				{
					id: "mr-cdn",
					type: "azure-frontdoor",
					provider: "azure",
					label: "Global Edge WAF",
					sublabel: "Anycast DDoS",
					iconKey: "cdn",
					x: 290,
					y: 230,
					width: 184,
					height: 76,
					colorTheme: "rose",
					seed: 7102
				},
				{
					id: "mr-app-a",
					type: "gcp-cloudrun",
					provider: "gcp",
					label: "Compute Cluster A",
					sublabel: "Auto-scale N+2",
					iconKey: "container",
					x: 580,
					y: 120,
					width: 184,
					height: 76,
					colorTheme: "indigo",
					seed: 7103,
					parentId: "mr-reg-a"
				},
				{
					id: "mr-db-a",
					type: "azure-cosmos",
					provider: "azure",
					label: "Primary DB A",
					sublabel: "Multi-Master",
					iconKey: "nosql",
					x: 830,
					y: 120,
					width: 184,
					height: 76,
					colorTheme: "emerald",
					seed: 7104,
					parentId: "mr-reg-a"
				},
				{
					id: "mr-app-b",
					type: "gcp-cloudrun",
					provider: "gcp",
					label: "Compute Cluster B",
					sublabel: "Auto-scale N+2",
					iconKey: "container",
					x: 580,
					y: 375,
					width: 184,
					height: 76,
					colorTheme: "sky",
					seed: 7105,
					parentId: "mr-reg-b"
				},
				{
					id: "mr-db-b",
					type: "azure-cosmos",
					provider: "azure",
					label: "Primary DB B",
					sublabel: "Multi-Master",
					iconKey: "nosql",
					x: 830,
					y: 375,
					width: 184,
					height: 76,
					colorTheme: "emerald",
					seed: 7106,
					parentId: "mr-reg-b"
				}
			],
			texts: [],
			edges: [
				{
					id: "mr-e1",
					sourceId: "mr-dns",
					sourceAnchor: "right",
					targetId: "mr-cdn",
					targetAnchor: "left",
					label: "Resolve",
					lineStyle: "solid",
					routing: "straight",
					arrowHead: "end",
					colorTheme: "violet",
					seed: 7201
				},
				{
					id: "mr-e2",
					sourceId: "mr-cdn",
					sourceAnchor: "top",
					targetId: "mr-app-a",
					targetAnchor: "left",
					label: "50% Traffic",
					lineStyle: "solid",
					routing: "curved",
					arrowHead: "end",
					colorTheme: "indigo",
					seed: 7202
				},
				{
					id: "mr-e3",
					sourceId: "mr-cdn",
					sourceAnchor: "bottom",
					targetId: "mr-app-b",
					targetAnchor: "left",
					label: "50% Traffic",
					lineStyle: "solid",
					routing: "curved",
					arrowHead: "end",
					colorTheme: "sky",
					seed: 7203
				},
				{
					id: "mr-e4",
					sourceId: "mr-app-a",
					sourceAnchor: "right",
					targetId: "mr-db-a",
					targetAnchor: "left",
					label: "R/W",
					lineStyle: "solid",
					routing: "straight",
					arrowHead: "both",
					colorTheme: "emerald",
					seed: 7204
				},
				{
					id: "mr-e5",
					sourceId: "mr-app-b",
					sourceAnchor: "right",
					targetId: "mr-db-b",
					targetAnchor: "left",
					label: "R/W",
					lineStyle: "solid",
					routing: "straight",
					arrowHead: "both",
					colorTheme: "emerald",
					seed: 7205
				},
				{
					id: "mr-e6",
					sourceId: "mr-db-a",
					sourceAnchor: "bottom",
					targetId: "mr-db-b",
					targetAnchor: "top",
					label: "Sync <10ms",
					lineStyle: "dashed",
					routing: "straight",
					arrowHead: "both",
					colorTheme: "emerald",
					seed: 7206
				}
			]
		})
	},
	{
		id: "blank",
		name: "Kanvas Kosong",
		description: "Mulai diagram arsitektur infrastruktur dari nol",
		build: () => ({
			version: 2,
			title: "Arsitektur Baru",
			updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
			groups: [],
			nodes: [],
			texts: [],
			edges: []
		})
	}
];
// src/utils/geometry.ts
function randomSeed() {
	return Math.floor(Math.random() * 0x7ffffff8) + 1;
}
function resolveEdgeEndpoint(doc, id, kind = "node") {
	if (kind === "group") return doc.groups.find((g) => g.id === id) ?? null;
	return doc.nodes.find((n) => n.id === id) ?? doc.groups.find((g) => g.id === id) ?? null;
}
function getAnchorPoint(box, side) {
	switch (side) {
		case "top": return {
			x: box.x + box.width / 2,
			y: box.y
		};
		case "right": return {
			x: box.x + box.width,
			y: box.y + box.height / 2
		};
		case "bottom": return {
			x: box.x + box.width / 2,
			y: box.y + box.height
		};
		case "left": return {
			x: box.x,
			y: box.y + box.height / 2
		};
	}
}
function getAnchorDirection(side) {
	switch (side) {
		case "top": return {
			x: 0,
			y: -1
		};
		case "right": return {
			x: 1,
			y: 0
		};
		case "bottom": return {
			x: 0,
			y: 1
		};
		case "left": return {
			x: -1,
			y: 0
		};
	}
}
function cleanOrthogonalPoints(raw) {
	const deduped = [];
	for (const pt of raw) {
		const prev = deduped[deduped.length - 1];
		if (!prev || Math.hypot(pt.x - prev.x, pt.y - prev.y) > .5) deduped.push(pt);
	}
	if (deduped.length <= 2) return deduped;
	const simplified = [deduped[0]];
	for (let i = 1; i < deduped.length - 1; i++) {
		const a = simplified[simplified.length - 1];
		const b = deduped[i];
		const c = deduped[i + 1];
		const sameX = Math.abs(a.x - b.x) < .5 && Math.abs(b.x - c.x) < .5;
		const sameY = Math.abs(a.y - b.y) < .5 && Math.abs(b.y - c.y) < .5;
		if (!sameX && !sameY) simplified.push(b);
	}
	simplified.push(deduped[deduped.length - 1]);
	return simplified;
}
function polylineMidpoint(points) {
	if (points.length === 0) return {
		x: 0,
		y: 0
	};
	if (points.length === 1) return points[0];
	let total = 0;
	const segLengths = [];
	for (let i = 0; i < points.length - 1; i++) {
		const len = Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y);
		segLengths.push(len);
		total += len;
	}
	if (total === 0) return points[0];
	let target = total / 2;
	for (let i = 0; i < segLengths.length; i++) {
		const len = segLengths[i];
		if (target <= len || i === segLengths.length - 1) {
			const t = len > 0 ? target / len : 0;
			return {
				x: points[i].x + (points[i + 1].x - points[i].x) * t,
				y: points[i].y + (points[i + 1].y - points[i].y) * t
			};
		}
		target -= len;
	}
	return points[0];
}
function buildOrthogonalPoints(start, sourceAnchor, end, targetAnchor) {
	const d1 = getAnchorDirection(sourceAnchor);
	const d2 = getAnchorDirection(targetAnchor);
	const margin = 28;
	const p1 = {
		x: start.x + d1.x * margin,
		y: start.y + d1.y * margin
	};
	const p2 = {
		x: end.x + d2.x * margin,
		y: end.y + d2.y * margin
	};
	const h1 = d1.x !== 0;
	const h2 = d2.x !== 0;
	let pts;
	if (h1 && h2) {
		if (d1.x === -d2.x && (end.x - start.x) * d1.x >= margin) {
			const midX = (start.x + end.x) / 2;
			pts = [
				start,
				{
					x: midX,
					y: start.y
				},
				{
					x: midX,
					y: end.y
				},
				end
			];
		} else {
			const midY = (p1.y + p2.y) / 2;
			pts = [
				start,
				p1,
				{
					x: p1.x,
					y: midY
				},
				{
					x: p2.x,
					y: midY
				},
				p2,
				end
			];
		}
	} else if (!h1 && !h2) {
		if (d1.y === -d2.y && (end.y - start.y) * d1.y >= margin) {
			const midY = (start.y + end.y) / 2;
			pts = [
				start,
				{
					x: start.x,
					y: midY
				},
				{
					x: end.x,
					y: midY
				},
				end
			];
		} else {
			const midX = (p1.x + p2.x) / 2;
			pts = [
				start,
				p1,
				{
					x: midX,
					y: p1.y
				},
				{
					x: midX,
					y: p2.y
				},
				p2,
				end
			];
		}
	} else if (h1 && !h2) {
		if ((end.x - start.x) * d1.x >= margin && (start.y - end.y) * d2.y >= margin) pts = [
			start,
			{
				x: end.x,
				y: start.y
			},
			end
		];
		else pts = [
			start,
			p1,
			{
				x: p1.x,
				y: p2.y
			},
			p2,
			end
		];
	} else if ((end.y - start.y) * d1.y >= margin && (start.x - end.x) * d2.x >= margin) pts = [
		start,
		{
			x: start.x,
			y: end.y
		},
		end
	];
	else pts = [
		start,
		p1,
		{
			x: p2.x,
			y: p1.y
		},
		p2,
		end
	];
	return cleanOrthogonalPoints(pts);
}
function computeEdgeGeometry(edge, sourceBox, targetBox) {
	const start = getAnchorPoint(sourceBox, edge.sourceAnchor);
	const end = getAnchorPoint(targetBox, edge.targetAnchor);
	const routing = edge.routing ?? edge.curveType ?? "curved";
	if (routing === "straight") {
		const midpoint = {
			x: (start.x + end.x) / 2,
			y: (start.y + end.y) / 2
		};
		const endAngle = Math.atan2(end.y - start.y, end.x - start.x);
		const startAngle = Math.atan2(start.y - end.y, start.x - end.x);
		return {
			start,
			end,
			c1: start,
			c2: end,
			points: [start, end],
			midpoint,
			endAngle,
			startAngle,
			svgPath: `M ${start.x} ${start.y} L ${end.x} ${end.y}`
		};
	}
	if (routing === "orthogonal") {
		const points = buildOrthogonalPoints(start, edge.sourceAnchor, end, edge.targetAnchor);
		const midpoint = polylineMidpoint(points);
		const second = points[1] ?? end;
		const prevLast = points[points.length - 2] ?? start;
		return {
			start,
			end,
			c1: second,
			c2: prevLast,
			points,
			midpoint,
			endAngle: Math.atan2(end.y - prevLast.y, end.x - prevLast.x),
			startAngle: Math.atan2(start.y - second.y, start.x - second.x),
			svgPath: points.map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ")
		};
	}
	const dist = Math.hypot(end.x - start.x, end.y - start.y);
	const offset = Math.max(44, Math.min(140, dist * .42));
	const d1 = getAnchorDirection(edge.sourceAnchor);
	const d2 = getAnchorDirection(edge.targetAnchor);
	const c1 = {
		x: start.x + d1.x * offset,
		y: start.y + d1.y * offset
	};
	const c2 = {
		x: end.x + d2.x * offset,
		y: end.y + d2.y * offset
	};
	const midpoint = {
		x: .125 * start.x + .375 * c1.x + .375 * c2.x + .125 * end.x,
		y: .125 * start.y + .375 * c1.y + .375 * c2.y + .125 * end.y
	};
	const endAngle = Math.atan2(end.y - c2.y, end.x - c2.x);
	const startAngle = Math.atan2(start.y - c1.y, start.x - c1.x);
	return {
		start,
		end,
		c1,
		c2,
		points: [
			start,
			c1,
			c2,
			end
		],
		midpoint,
		endAngle,
		startAngle,
		svgPath: `M ${start.x} ${start.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${end.x} ${end.y}`
	};
}
function getArrowheadPoints(tip, angle, length = 12, spread = .46) {
	return [{
		x: tip.x - length * Math.cos(angle - spread),
		y: tip.y - length * Math.sin(angle - spread)
	}, {
		x: tip.x - length * Math.cos(angle + spread),
		y: tip.y - length * Math.sin(angle + spread)
	}];
}
function computeDiagramBounds(doc, selection) {
	const selectedIds = selection && selection.length > 0 ? new Set(selection.map((s) => `${s.kind}:${s.id}`)) : null;
	const groups = selectedIds ? doc.groups.filter((g) => selectedIds.has(`group:${g.id}`)) : doc.groups;
	const nodes = selectedIds ? doc.nodes.filter((n) => selectedIds.has(`node:${n.id}`)) : doc.nodes;
	const texts = selectedIds ? doc.texts.filter((t) => selectedIds.has(`text:${t.id}`)) : doc.texts;
	const edges = selectedIds ? doc.edges.filter((e) => selectedIds.has(`edge:${e.id}`) || selectedIds.has(`${e.sourceKind ?? "node"}:${e.sourceId}`) && selectedIds.has(`${e.targetKind ?? "node"}:${e.targetId}`)) : doc.edges;
	if (nodes.length === 0 && groups.length === 0 && texts.length === 0 && edges.length === 0) return null;
	let minX = 1e400;
	let minY = 1e400;
	let maxX = -1e400;
	let maxY = -1e400;
	for (const g of groups) {
		const estHeaderW = 24 + (g.label.length + (g.meta ? g.meta.length + 3 : 0)) * 8.2;
		minX = Math.min(minX, g.x);
		minY = Math.min(minY, g.y - 28);
		maxX = Math.max(maxX, g.x + Math.max(g.width, estHeaderW));
		maxY = Math.max(maxY, g.y + g.height);
	}
	for (const n of nodes) {
		minX = Math.min(minX, n.x);
		minY = Math.min(minY, n.y);
		maxX = Math.max(maxX, n.x + n.width);
		maxY = Math.max(maxY, n.y + n.height);
	}
	for (const t of texts) {
		minX = Math.min(minX, t.x);
		minY = Math.min(minY, t.y);
		maxX = Math.max(maxX, t.x + t.width);
		maxY = Math.max(maxY, t.y + t.height);
	}
	for (const e of edges) {
		const src = resolveEdgeEndpoint(doc, e.sourceId, e.sourceKind);
		const tgt = resolveEdgeEndpoint(doc, e.targetId, e.targetKind);
		if (!src || !tgt) continue;
		const geom = computeEdgeGeometry(e, src, tgt);
		for (const pt of geom.points) {
			minX = Math.min(minX, pt.x - 14);
			maxX = Math.max(maxX, pt.x + 14);
			minY = Math.min(minY, pt.y - 14);
			maxY = Math.max(maxY, pt.y + 14);
		}
		const halfLabelW = e.label.trim() ? Math.max(32, e.label.trim().length * 4.5 + 12) : 24;
		minX = Math.min(minX, geom.midpoint.x - halfLabelW);
		maxX = Math.max(maxX, geom.midpoint.x + halfLabelW);
		minY = Math.min(minY, geom.midpoint.y - 24);
		maxY = Math.max(maxY, geom.midpoint.y + 24);
	}
	if (!Number.isFinite(minX)) return null;
	return {
		minX,
		minY,
		maxX,
		maxY,
		width: Math.max(1, maxX - minX),
		height: Math.max(1, maxY - minY)
	};
}
/**
* Finds the smallest-area group whose rectangle contains the center point of `box`.
*/
function findSmallestContainingGroup(groups, box, excludeGroupIds) {
	const cx = box.x + box.width / 2;
	const cy = box.y + box.height / 2;
	let best = null;
	let bestArea = 1e400;
	for (const g of groups) {
		if (excludeGroupIds?.has(g.id)) continue;
		if (cx >= g.x && cx <= g.x + g.width && cy >= g.y && cy <= g.y + g.height) {
			const area = g.width * g.height;
			if (area < bestArea) {
				bestArea = area;
				best = g;
			}
		}
	}
	return best;
}
/**
* Infers `parentId` hierarchy from geometry for legacy v1 documents that lacked `parentId`.
*/
function inferContainment(doc) {
	const groups = doc.groups.map((g) => {
		if (g.parentId) return g;
		const parent = findSmallestContainingGroup(doc.groups.filter((other) => other.id !== g.id && other.width * other.height > g.width * g.height), g);
		return parent ? {
			...g,
			parentId: parent.id
		} : g;
	});
	const nodes = doc.nodes.map((n) => {
		if (n.parentId) return n;
		const parent = findSmallestContainingGroup(groups, n);
		return parent ? {
			...n,
			parentId: parent.id
		} : n;
	});
	const texts = doc.texts.map((t) => {
		if (t.parentId) return t;
		const parent = findSmallestContainingGroup(groups, t);
		return parent ? {
			...t,
			parentId: parent.id
		} : t;
	});
	return {
		...doc,
		groups,
		nodes,
		texts
	};
}
const generator = (/* @__PURE__ */ __toESM((/* @__PURE__ */ __commonJSMin(((exports, module) => {
	var t = function(e, n) {
		return t = Object.setPrototypeOf || { __proto__: [] } instanceof Array && function(t, e) {
			t.__proto__ = e;
		} || function(t, e) {
			for (var n in e) Object.prototype.hasOwnProperty.call(e, n) && (t[n] = e[n]);
		}, t(e, n);
	};
	function e(e, n) {
		if ("function" != typeof n && null !== n) throw new TypeError("Class extends value " + String(n) + " is not a constructor or null");
		function r() {
			this.constructor = e;
		}
		t(e, n), e.prototype = null === n ? Object.create(n) : (r.prototype = n.prototype, new r());
	}
	var n = function() {
		return n = Object.assign || function(t) {
			for (var e, n = 1, r = arguments.length; n < r; n++) for (var a in e = arguments[n]) Object.prototype.hasOwnProperty.call(e, a) && (t[a] = e[a]);
			return t;
		}, n.apply(this, arguments);
	};
	function r(t, e, n) {
		if (n || 2 === arguments.length) for (var r, a = 0, s = e.length; a < s; a++) !r && a in e || (r || (r = Array.prototype.slice.call(e, 0, a)), r[a] = e[a]);
		return t.concat(r || Array.prototype.slice.call(e));
	}
	function a(t, e, n) {
		if (t && t.length) {
			const [r, a] = e, s = Math.PI / 180 * n, o = Math.cos(s), i = Math.sin(s);
			for (const e of t) {
				const [t, n] = e;
				e[0] = (t - r) * o - (n - a) * i + r, e[1] = (t - r) * i + (n - a) * o + a;
			}
		}
	}
	function s(t, e) {
		return t[0] === e[0] && t[1] === e[1];
	}
	function o(t, e, n, r = 1) {
		const o = n, i = Math.max(e, .1), h = t[0] && t[0][0] && "number" == typeof t[0][0] ? [t] : t, u = [0, 0];
		if (o) for (const t of h) a(t, u, o);
		const p = function(t, e, n) {
			const r = [];
			for (const e of t) {
				const t = [...e];
				s(t[0], t[t.length - 1]) || t.push([t[0][0], t[0][1]]), t.length > 2 && r.push(t);
			}
			const a = [];
			e = Math.max(e, .1);
			const o = [];
			for (const t of r) for (let e = 0; e < t.length - 1; e++) {
				const n = t[e], r = t[e + 1];
				if (n[1] !== r[1]) {
					const t = Math.min(n[1], r[1]);
					o.push({
						ymin: t,
						ymax: Math.max(n[1], r[1]),
						x: t === n[1] ? n[0] : r[0],
						islope: (r[0] - n[0]) / (r[1] - n[1])
					});
				}
			}
			if (o.sort(((t, e) => t.ymin < e.ymin ? -1 : t.ymin > e.ymin ? 1 : t.x < e.x ? -1 : t.x > e.x ? 1 : t.ymax === e.ymax ? 0 : (t.ymax - e.ymax) / Math.abs(t.ymax - e.ymax))), !o.length) return a;
			let i = [], h = o[0].ymin, u = 0;
			for (; i.length || o.length;) {
				if (o.length) {
					let t = -1;
					for (let e = 0; e < o.length && !(o[e].ymin > h); e++) t = e;
					o.splice(0, t + 1).forEach(((t) => {
						i.push({
							s: h,
							edge: t
						});
					}));
				}
				if (i = i.filter(((t) => !(t.edge.ymax <= h))), i.sort(((t, e) => t.edge.x === e.edge.x ? 0 : (t.edge.x - e.edge.x) / Math.abs(t.edge.x - e.edge.x))), (1 !== n || u % e == 0) && i.length > 1) for (let t = 0; t < i.length; t += 2) {
					const e = t + 1;
					if (e >= i.length) break;
					const n = i[t].edge, r = i[e].edge;
					a.push([[Math.round(n.x), h], [Math.round(r.x), h]]);
				}
				h += n, i.forEach(((t) => {
					t.edge.x = t.edge.x + n * t.edge.islope;
				})), u++;
			}
			return a;
		}(h, i, r);
		if (o) {
			for (const t of h) a(t, u, -o);
			(function(t, e, n) {
				const r = [];
				t.forEach(((t) => r.push(...t))), a(r, e, n);
			})(p, u, -o);
		}
		return p;
	}
	function i(t, e) {
		var n, r = e.hachureAngle + 90, a = e.hachureGap;
		a < 0 && (a = 4 * e.strokeWidth), a = Math.round(Math.max(a, .1));
		var s = 1;
		return e.roughness >= 1 && ((null === (n = e.randomizer) || void 0 === n ? void 0 : n.next()) || Math.random()) > .7 && (s = a), o(t, a, r, s || 1);
	}
	var h = function() {
		function t(t) {
			this.helper = t;
		}
		return t.prototype.fillPolygons = function(t, e) {
			return this._fillPolygons(t, e);
		}, t.prototype._fillPolygons = function(t, e) {
			var n = i(t, e);
			return {
				type: "fillSketch",
				ops: this.renderLines(n, e)
			};
		}, t.prototype.renderLines = function(t, e) {
			for (var n = [], r = 0, a = t; r < a.length; r++) {
				var s = a[r];
				n.push.apply(n, this.helper.doubleLineOps(s[0][0], s[0][1], s[1][0], s[1][1], e));
			}
			return n;
		}, t;
	}();
	function u(t) {
		var e = t[0], n = t[1];
		return Math.sqrt(Math.pow(e[0] - n[0], 2) + Math.pow(e[1] - n[1], 2));
	}
	var p = function(t) {
		function n() {
			return null !== t && t.apply(this, arguments) || this;
		}
		return e(n, t), n.prototype.fillPolygons = function(t, e) {
			var n = e.hachureGap;
			n < 0 && (n = 4 * e.strokeWidth), n = Math.max(n, .1);
			for (var a = i(t, Object.assign({}, e, { hachureGap: n })), s = Math.PI / 180 * e.hachureAngle, o = [], h = .5 * n * Math.cos(s), p = .5 * n * Math.sin(s), l = 0, c = a; l < c.length; l++) {
				var f = c[l], d = f[0], g = f[1];
				u([d, g]) && o.push([[d[0] - h, d[1] + p], r([], g, !0)], [[d[0] + h, d[1] - p], r([], g, !0)]);
			}
			return {
				type: "fillSketch",
				ops: this.renderLines(o, e)
			};
		}, n;
	}(h);
	var l = function(t) {
		function n() {
			return null !== t && t.apply(this, arguments) || this;
		}
		return e(n, t), n.prototype.fillPolygons = function(t, e) {
			var n = this._fillPolygons(t, e), r = Object.assign({}, e, { hachureAngle: e.hachureAngle + 90 }), a = this._fillPolygons(t, r);
			return n.ops = n.ops.concat(a.ops), n;
		}, n;
	}(h);
	var c = function() {
		function t(t) {
			this.helper = t;
		}
		return t.prototype.fillPolygons = function(t, e) {
			var n = i(t, e = Object.assign({}, e, { hachureAngle: 0 }));
			return this.dotsOnLines(n, e);
		}, t.prototype.dotsOnLines = function(t, e) {
			var n = [], r = e.hachureGap;
			r < 0 && (r = 4 * e.strokeWidth), r = Math.max(r, .1);
			var a = e.fillWeight;
			a < 0 && (a = e.strokeWidth / 2);
			for (var s = r / 4, o = 0, i = t; o < i.length; o++) for (var h = i[o], p = u(h), l = p / r, c = Math.ceil(l) - 1, f = p - c * r, d = (h[0][0] + h[1][0]) / 2 - r / 4, g = Math.min(h[0][1], h[1][1]), y = 0; y < c; y++) {
				var v = g + f + y * r, M = d - s + 2 * Math.random() * s, k = v - s + 2 * Math.random() * s, b = this.helper.ellipse(M, k, a, a, e);
				n.push.apply(n, b.ops);
			}
			return {
				type: "fillSketch",
				ops: n
			};
		}, t;
	}();
	var f = function() {
		function t(t) {
			this.helper = t;
		}
		return t.prototype.fillPolygons = function(t, e) {
			var n = i(t, e);
			return {
				type: "fillSketch",
				ops: this.dashedLine(n, e)
			};
		}, t.prototype.dashedLine = function(t, e) {
			var n = this, r = e.dashOffset < 0 ? e.hachureGap < 0 ? 4 * e.strokeWidth : e.hachureGap : e.dashOffset, a = e.dashGap < 0 ? e.hachureGap < 0 ? 4 * e.strokeWidth : e.hachureGap : e.dashGap, s = [];
			return t.forEach((function(t) {
				var o = u(t), i = Math.floor(o / (r + a)), h = (o + a - i * (r + a)) / 2, p = t[0], l = t[1];
				p[0] > l[0] && (p = t[1], l = t[0]);
				for (var c = Math.atan((l[1] - p[1]) / (l[0] - p[0])), f = 0; f < i; f++) {
					var d = f * (r + a), g = d + r, y = [p[0] + d * Math.cos(c) + h * Math.cos(c), p[1] + d * Math.sin(c) + h * Math.sin(c)], v = [p[0] + g * Math.cos(c) + h * Math.cos(c), p[1] + g * Math.sin(c) + h * Math.sin(c)];
					s.push.apply(s, n.helper.doubleLineOps(y[0], y[1], v[0], v[1], e));
				}
			})), s;
		}, t;
	}();
	var d = function() {
		function t(t) {
			this.helper = t;
		}
		return t.prototype.fillPolygons = function(t, e) {
			var n = e.hachureGap < 0 ? 4 * e.strokeWidth : e.hachureGap, r = e.zigzagOffset < 0 ? n : e.zigzagOffset, a = i(t, e = Object.assign({}, e, { hachureGap: n + r }));
			return {
				type: "fillSketch",
				ops: this.zigzagLines(a, r, e)
			};
		}, t.prototype.zigzagLines = function(t, e, n) {
			var a = this, s = [];
			return t.forEach((function(t) {
				var o = u(t), i = Math.round(o / (2 * e)), h = t[0], p = t[1];
				h[0] > p[0] && (h = t[1], p = t[0]);
				for (var l = Math.atan((p[1] - h[1]) / (p[0] - h[0])), c = 0; c < i; c++) {
					var f = 2 * c * e, d = 2 * (c + 1) * e, g = Math.sqrt(2 * Math.pow(e, 2)), y = [h[0] + f * Math.cos(l), h[1] + f * Math.sin(l)], v = [h[0] + d * Math.cos(l), h[1] + d * Math.sin(l)], M = [y[0] + g * Math.cos(l + Math.PI / 4), y[1] + g * Math.sin(l + Math.PI / 4)];
					s.push.apply(s, r(r([], a.helper.doubleLineOps(y[0], y[1], M[0], M[1], n), !1), a.helper.doubleLineOps(M[0], M[1], v[0], v[1], n), !1));
				}
			})), s;
		}, t;
	}();
	var g = {};
	var y = function() {
		function t(t) {
			this.seed = t;
		}
		return t.prototype.next = function() {
			return this.seed ? (Math.pow(2, 31) - 1 & (this.seed = Math.imul(48271, this.seed))) / Math.pow(2, 31) : Math.random();
		}, t;
	}();
	const v = 0;
	const M = 1;
	const k = 2;
	const b = {
		A: 7,
		a: 7,
		C: 6,
		c: 6,
		H: 1,
		h: 1,
		L: 2,
		l: 2,
		M: 2,
		m: 2,
		Q: 4,
		q: 4,
		S: 4,
		s: 4,
		T: 2,
		t: 2,
		V: 1,
		v: 1,
		Z: 0,
		z: 0
	};
	function m(t, e) {
		return t.type === e;
	}
	function w(t) {
		const e = [], n = function(t) {
			const e = new Array();
			for (; "" !== t;) if (t.match(/^([ \t\r\n,]+)/)) t = t.substr(RegExp.$1.length);
			else if (t.match(/^([aAcChHlLmMqQsStTvVzZ])/)) e[e.length] = {
				type: v,
				text: RegExp.$1
			}, t = t.substr(RegExp.$1.length);
			else {
				if (!t.match(/^(([-+]?[0-9]+(\.[0-9]*)?|[-+]?\.[0-9]+)([eE][-+]?[0-9]+)?)/)) return [];
				e[e.length] = {
					type: M,
					text: `${parseFloat(RegExp.$1)}`
				}, t = t.substr(RegExp.$1.length);
			}
			return e[e.length] = {
				type: k,
				text: ""
			}, e;
		}(t);
		let r = "BOD", a = 0, s = n[a];
		for (; !m(s, k);) {
			let o = 0;
			const i = [];
			if ("BOD" === r) {
				if ("M" !== s.text && "m" !== s.text) return w("M0,0" + t);
				a++, o = b[s.text], r = s.text;
			} else m(s, M) ? o = b[r] : (a++, o = b[s.text], r = s.text);
			if (!(a + o < n.length)) throw new Error("Path data ended short");
			for (let t = a; t < a + o; t++) {
				const e = n[t];
				if (!m(e, M)) throw new Error("Param not a number: " + r + "," + e.text);
				i[i.length] = +e.text;
			}
			if ("number" != typeof b[r]) throw new Error("Bad segment: " + r);
			{
				const t = {
					key: r,
					data: i
				};
				e.push(t), a += o, s = n[a], "M" === r && (r = "L"), "m" === r && (r = "l");
			}
		}
		return e;
	}
	function P(t) {
		let e = 0, n = 0, r = 0, a = 0;
		const s = [];
		for (const { key: o, data: i } of t) switch (o) {
			case "M":
				s.push({
					key: "M",
					data: [...i]
				}), [e, n] = i, [r, a] = i;
				break;
			case "m":
				e += i[0], n += i[1], s.push({
					key: "M",
					data: [e, n]
				}), r = e, a = n;
				break;
			case "L":
				s.push({
					key: "L",
					data: [...i]
				}), [e, n] = i;
				break;
			case "l":
				e += i[0], n += i[1], s.push({
					key: "L",
					data: [e, n]
				});
				break;
			case "C":
				s.push({
					key: "C",
					data: [...i]
				}), e = i[4], n = i[5];
				break;
			case "c": {
				const t = i.map(((t, r) => r % 2 ? t + n : t + e));
				s.push({
					key: "C",
					data: t
				}), e = t[4], n = t[5];
				break;
			}
			case "Q":
				s.push({
					key: "Q",
					data: [...i]
				}), e = i[2], n = i[3];
				break;
			case "q": {
				const t = i.map(((t, r) => r % 2 ? t + n : t + e));
				s.push({
					key: "Q",
					data: t
				}), e = t[2], n = t[3];
				break;
			}
			case "A":
				s.push({
					key: "A",
					data: [...i]
				}), e = i[5], n = i[6];
				break;
			case "a":
				e += i[5], n += i[6], s.push({
					key: "A",
					data: [
						i[0],
						i[1],
						i[2],
						i[3],
						i[4],
						e,
						n
					]
				});
				break;
			case "H":
				s.push({
					key: "H",
					data: [...i]
				}), e = i[0];
				break;
			case "h":
				e += i[0], s.push({
					key: "H",
					data: [e]
				});
				break;
			case "V":
				s.push({
					key: "V",
					data: [...i]
				}), n = i[0];
				break;
			case "v":
				n += i[0], s.push({
					key: "V",
					data: [n]
				});
				break;
			case "S":
				s.push({
					key: "S",
					data: [...i]
				}), e = i[2], n = i[3];
				break;
			case "s": {
				const t = i.map(((t, r) => r % 2 ? t + n : t + e));
				s.push({
					key: "S",
					data: t
				}), e = t[2], n = t[3];
				break;
			}
			case "T":
				s.push({
					key: "T",
					data: [...i]
				}), e = i[0], n = i[1];
				break;
			case "t":
				e += i[0], n += i[1], s.push({
					key: "T",
					data: [e, n]
				});
				break;
			case "Z":
			case "z": s.push({
				key: "Z",
				data: []
			}), e = r, n = a;
		}
		return s;
	}
	function x(t) {
		const e = [];
		let n = "", r = 0, a = 0, s = 0, o = 0, i = 0, h = 0;
		for (const { key: u, data: p } of t) {
			switch (u) {
				case "M":
					e.push({
						key: "M",
						data: [...p]
					}), [r, a] = p, [s, o] = p;
					break;
				case "C":
					e.push({
						key: "C",
						data: [...p]
					}), r = p[4], a = p[5], i = p[2], h = p[3];
					break;
				case "L":
					e.push({
						key: "L",
						data: [...p]
					}), [r, a] = p;
					break;
				case "H":
					r = p[0], e.push({
						key: "L",
						data: [r, a]
					});
					break;
				case "V":
					a = p[0], e.push({
						key: "L",
						data: [r, a]
					});
					break;
				case "S": {
					let t = 0, s = 0;
					"C" === n || "S" === n ? (t = r + (r - i), s = a + (a - h)) : (t = r, s = a), e.push({
						key: "C",
						data: [
							t,
							s,
							...p
						]
					}), i = p[0], h = p[1], r = p[2], a = p[3];
					break;
				}
				case "T": {
					const [t, s] = p;
					let o = 0, u = 0;
					"Q" === n || "T" === n ? (o = r + (r - i), u = a + (a - h)) : (o = r, u = a);
					const l = r + 2 * (o - r) / 3, c = a + 2 * (u - a) / 3, f = t + 2 * (o - t) / 3, d = s + 2 * (u - s) / 3;
					e.push({
						key: "C",
						data: [
							l,
							c,
							f,
							d,
							t,
							s
						]
					}), i = o, h = u, r = t, a = s;
					break;
				}
				case "Q": {
					const [t, n, s, o] = p, u = r + 2 * (t - r) / 3, l = a + 2 * (n - a) / 3, c = s + 2 * (t - s) / 3, f = o + 2 * (n - o) / 3;
					e.push({
						key: "C",
						data: [
							u,
							l,
							c,
							f,
							s,
							o
						]
					}), i = t, h = n, r = s, a = o;
					break;
				}
				case "A": {
					const t = Math.abs(p[0]), n = Math.abs(p[1]), s = p[2], o = p[3], i = p[4], h = p[5], u = p[6];
					if (0 === t || 0 === n) e.push({
						key: "C",
						data: [
							r,
							a,
							h,
							u,
							h,
							u
						]
					}), r = h, a = u;
					else if (r !== h || a !== u) O(r, a, h, u, t, n, s, o, i).forEach((function(t) {
						e.push({
							key: "C",
							data: t
						});
					})), r = h, a = u;
					break;
				}
				case "Z": e.push({
					key: "Z",
					data: []
				}), r = s, a = o;
			}
			n = u;
		}
		return e;
	}
	function S(t, e, n) {
		return [t * Math.cos(n) - e * Math.sin(n), t * Math.sin(n) + e * Math.cos(n)];
	}
	function O(t, e, n, r, a, s, o, i, h, u) {
		const p = (l = o, Math.PI * l / 180);
		var l;
		let c = [], f = 0, d = 0, g = 0, y = 0;
		if (u) [f, d, g, y] = u;
		else {
			[t, e] = S(t, e, -p), [n, r] = S(n, r, -p);
			const o = (t - n) / 2, u = (e - r) / 2;
			let l = o * o / (a * a) + u * u / (s * s);
			l > 1 && (l = Math.sqrt(l), a *= l, s *= l);
			const c = a * a, v = s * s, M = c * v - c * u * u - v * o * o, k = c * u * u + v * o * o, b = (i === h ? -1 : 1) * Math.sqrt(Math.abs(M / k));
			g = b * a * u / s + (t + n) / 2, y = b * -s * o / a + (e + r) / 2, f = Math.asin(parseFloat(((e - y) / s).toFixed(9))), d = Math.asin(parseFloat(((r - y) / s).toFixed(9))), t < g && (f = Math.PI - f), n < g && (d = Math.PI - d), f < 0 && (f = 2 * Math.PI + f), d < 0 && (d = 2 * Math.PI + d), h && f > d && (f -= 2 * Math.PI), !h && d > f && (d -= 2 * Math.PI);
		}
		let v = d - f;
		if (Math.abs(v) > 120 * Math.PI / 180) {
			const t = d, e = n, i = r;
			d = h && d > f ? f + 120 * Math.PI / 180 * 1 : f + 120 * Math.PI / 180 * -1, c = O(n = g + a * Math.cos(d), r = y + s * Math.sin(d), e, i, a, s, o, 0, h, [
				d,
				t,
				g,
				y
			]);
		}
		v = d - f;
		const M = Math.cos(f), k = Math.sin(f), b = Math.cos(d), m = Math.sin(d), w = Math.tan(v / 4), P = 4 / 3 * a * w, x = 4 / 3 * s * w, L = [t, e], T = [t + P * k, e - x * M], _ = [n + P * m, r - x * b], D = [n, r];
		if (T[0] = 2 * L[0] - T[0], T[1] = 2 * L[1] - T[1], u) return [
			T,
			_,
			D
		].concat(c);
		{
			c = [
				T,
				_,
				D
			].concat(c);
			const t = [];
			for (let e = 0; e < c.length; e += 3) {
				const n = S(c[e][0], c[e][1], p), r = S(c[e + 1][0], c[e + 1][1], p), a = S(c[e + 2][0], c[e + 2][1], p);
				t.push([
					n[0],
					n[1],
					r[0],
					r[1],
					a[0],
					a[1]
				]);
			}
			return t;
		}
	}
	var L = {
		randOffset: function(t, e) {
			return F(t, e);
		},
		randOffsetWithRange: function(t, e, n) {
			return q(t, e, n);
		},
		ellipse: function(t, e, n, r, a) {
			return C(t, e, a, I(n, r, a)).opset;
		},
		doubleLineOps: function(t, e, n, r, a) {
			return V(t, e, n, r, a, !0);
		}
	};
	function T(t, e, n, r, a) {
		return {
			type: "path",
			ops: V(t, e, n, r, a)
		};
	}
	function _(t, e, n) {
		var r = (t || []).length;
		if (r > 2) {
			for (var a = [], s = 0; s < r - 1; s++) a.push.apply(a, V(t[s][0], t[s][1], t[s + 1][0], t[s + 1][1], n));
			return e && a.push.apply(a, V(t[r - 1][0], t[r - 1][1], t[0][0], t[0][1], n)), {
				type: "path",
				ops: a
			};
		}
		return 2 === r ? T(t[0][0], t[0][1], t[1][0], t[1][1], n) : {
			type: "path",
			ops: []
		};
	}
	function D(t, e, n, r, a) {
		return function(t, e) {
			return _(t, !0, e);
		}([
			[t, e],
			[t + n, e],
			[t + n, e + r],
			[t, e + r]
		], a);
	}
	function A(t, e) {
		if (t.length) {
			for (var n = "number" == typeof t[0][0] ? [t] : t, r = Q(n[0], 1 * (1 + .2 * e.roughness), e), a = e.disableMultiStroke ? [] : Q(n[0], 1.5 * (1 + .22 * e.roughness), R(e)), s = 1; s < n.length; s++) {
				var o = n[s];
				if (o.length) {
					for (var i = Q(o, 1 * (1 + .2 * e.roughness), e), h = e.disableMultiStroke ? [] : Q(o, 1.5 * (1 + .22 * e.roughness), R(e)), u = 0, p = i; u < p.length; u++) "move" !== (f = p[u]).op && r.push(f);
					for (var l = 0, c = h; l < c.length; l++) {
						var f;
						"move" !== (f = c[l]).op && a.push(f);
					}
				}
			}
			return {
				type: "path",
				ops: r.concat(a)
			};
		}
		return {
			type: "path",
			ops: []
		};
	}
	function I(t, e, n) {
		var r = Math.sqrt(2 * Math.PI * Math.sqrt((Math.pow(t / 2, 2) + Math.pow(e / 2, 2)) / 2)), a = Math.ceil(Math.max(n.curveStepCount, n.curveStepCount / Math.sqrt(200) * r)), s = 2 * Math.PI / a, o = Math.abs(t / 2), i = Math.abs(e / 2), h = 1 - n.curveFitting;
		return {
			increment: s,
			rx: o += F(o * h, n),
			ry: i += F(i * h, n)
		};
	}
	function C(t, e, n, r) {
		var a = $(r.increment, t, e, r.rx, r.ry, 1, r.increment * q(.1, q(.4, 1, n), n), n), s = a[0], o = a[1], i = H(s, null, n);
		if (!n.disableMultiStroke && 0 !== n.roughness) {
			var h = H($(r.increment, t, e, r.rx, r.ry, 1.5, 0, n)[0], null, n);
			i = i.concat(h);
		}
		return {
			estimatedPoints: o,
			opset: {
				type: "path",
				ops: i
			}
		};
	}
	function z(t, e, n, a, s, o, i, h, u) {
		var p = t, l = e, c = Math.abs(n / 2), f = Math.abs(a / 2);
		c += F(.01 * c, u), f += F(.01 * f, u);
		for (var d = s, g = o; d < 0;) d += 2 * Math.PI, g += 2 * Math.PI;
		g - d > 2 * Math.PI && (d = 0, g = 2 * Math.PI);
		var y = 2 * Math.PI / u.curveStepCount, v = Math.min(y / 2, (g - d) / 2), M = N(v, p, l, c, f, d, g, 1, u);
		if (!u.disableMultiStroke) {
			var k = N(v, p, l, c, f, d, g, 1.5, u);
			M.push.apply(M, k);
		}
		return i && (h ? M.push.apply(M, r(r([], V(p, l, p + c * Math.cos(d), l + f * Math.sin(d), u), !1), V(p, l, p + c * Math.cos(g), l + f * Math.sin(g), u), !1)) : M.push({
			op: "lineTo",
			data: [p, l]
		}, {
			op: "lineTo",
			data: [p + c * Math.cos(d), l + f * Math.sin(d)]
		})), {
			type: "path",
			ops: M
		};
	}
	function W(t, e) {
		for (var n = [], r = [0, 0], a = [0, 0], s = 0, o = x(P(w(t))); s < o.length; s++) {
			var i = o[s], h = i.key, u = i.data;
			switch (h) {
				case "M":
					a = [u[0], u[1]], r = [u[0], u[1]];
					break;
				case "L":
					n.push.apply(n, V(a[0], a[1], u[0], u[1], e)), a = [u[0], u[1]];
					break;
				case "C":
					var p = u[0], l = u[1], c = u[2], f = u[3], d = u[4], g = u[5];
					n.push.apply(n, B(p, l, c, f, d, g, a, e)), a = [d, g];
					break;
				case "Z": n.push.apply(n, V(a[0], a[1], r[0], r[1], e)), a = [r[0], r[1]];
			}
		}
		return {
			type: "path",
			ops: n
		};
	}
	function E(t, e) {
		for (var n = [], r = 0, a = t; r < a.length; r++) {
			var s = a[r];
			if (s.length) {
				var o = e.maxRandomnessOffset || 0, i = s.length;
				if (i > 2) {
					n.push({
						op: "move",
						data: [s[0][0] + F(o, e), s[0][1] + F(o, e)]
					});
					for (var h = 1; h < i; h++) n.push({
						op: "lineTo",
						data: [s[h][0] + F(o, e), s[h][1] + F(o, e)]
					});
				}
			}
		}
		return {
			type: "fillPath",
			ops: n
		};
	}
	function G(t, e) {
		return function(t, e) {
			var n = t.fillStyle || "hachure";
			if (!g[n]) switch (n) {
				case "zigzag":
					g[n] || (g[n] = new p(e));
					break;
				case "cross-hatch":
					g[n] || (g[n] = new l(e));
					break;
				case "dots":
					g[n] || (g[n] = new c(e));
					break;
				case "dashed":
					g[n] || (g[n] = new f(e));
					break;
				case "zigzag-line":
					g[n] || (g[n] = new d(e));
					break;
				default: g[n = "hachure"] || (g[n] = new h(e));
			}
			return g[n];
		}(e, L).fillPolygons(t, e);
	}
	function R(t) {
		var e = n({}, t);
		return e.randomizer = void 0, t.seed && (e.seed = t.seed + 1), e;
	}
	function j(t) {
		return t.randomizer || (t.randomizer = new y(t.seed || 0)), t.randomizer.next();
	}
	function q(t, e, n, r) {
		return void 0 === r && (r = 1), n.roughness * r * (j(n) * (e - t) + t);
	}
	function F(t, e, n) {
		return void 0 === n && (n = 1), q(-t, t, e, n);
	}
	function V(t, e, n, r, a, s) {
		void 0 === s && (s = !1);
		var o = s ? a.disableMultiStrokeFill : a.disableMultiStroke, i = Z(t, e, n, r, a, !0, !1);
		if (o) return i;
		var h = Z(t, e, n, r, a, !0, !0);
		return i.concat(h);
	}
	function Z(t, e, n, r, a, s, o) {
		var i = Math.pow(t - n, 2) + Math.pow(e - r, 2), h = Math.sqrt(i), u = 1;
		u = h < 200 ? 1 : h > 500 ? .4 : -.0016668 * h + 1.233334;
		var p = a.maxRandomnessOffset || 0;
		p * p * 100 > i && (p = h / 10);
		var l = p / 2, c = .2 + .2 * j(a), f = a.bowing * a.maxRandomnessOffset * (r - e) / 200, d = a.bowing * a.maxRandomnessOffset * (t - n) / 200;
		f = F(f, a, u), d = F(d, a, u);
		var g = [], y = function() {
			return F(l, a, u);
		}, v = function() {
			return F(p, a, u);
		}, M = a.preserveVertices;
		return s && (o ? g.push({
			op: "move",
			data: [t + (M ? 0 : y()), e + (M ? 0 : y())]
		}) : g.push({
			op: "move",
			data: [t + (M ? 0 : F(p, a, u)), e + (M ? 0 : F(p, a, u))]
		})), o ? g.push({
			op: "bcurveTo",
			data: [
				f + t + (n - t) * c + y(),
				d + e + (r - e) * c + y(),
				f + t + 2 * (n - t) * c + y(),
				d + e + 2 * (r - e) * c + y(),
				n + (M ? 0 : y()),
				r + (M ? 0 : y())
			]
		}) : g.push({
			op: "bcurveTo",
			data: [
				f + t + (n - t) * c + v(),
				d + e + (r - e) * c + v(),
				f + t + 2 * (n - t) * c + v(),
				d + e + 2 * (r - e) * c + v(),
				n + (M ? 0 : v()),
				r + (M ? 0 : v())
			]
		}), g;
	}
	function Q(t, e, n) {
		if (!t.length) return [];
		var r = [];
		r.push([t[0][0] + F(e, n), t[0][1] + F(e, n)]), r.push([t[0][0] + F(e, n), t[0][1] + F(e, n)]);
		for (var a = 1; a < t.length; a++) r.push([t[a][0] + F(e, n), t[a][1] + F(e, n)]), a === t.length - 1 && r.push([t[a][0] + F(e, n), t[a][1] + F(e, n)]);
		return H(r, null, n);
	}
	function H(t, e, n) {
		var r = t.length, a = [];
		if (r > 3) {
			var s = [], o = 1 - n.curveTightness;
			a.push({
				op: "move",
				data: [t[1][0], t[1][1]]
			});
			for (var i = 1; i + 2 < r; i++) {
				var h = t[i];
				s[0] = [h[0], h[1]], s[1] = [h[0] + (o * t[i + 1][0] - o * t[i - 1][0]) / 6, h[1] + (o * t[i + 1][1] - o * t[i - 1][1]) / 6], s[2] = [t[i + 1][0] + (o * t[i][0] - o * t[i + 2][0]) / 6, t[i + 1][1] + (o * t[i][1] - o * t[i + 2][1]) / 6], s[3] = [t[i + 1][0], t[i + 1][1]], a.push({
					op: "bcurveTo",
					data: [
						s[1][0],
						s[1][1],
						s[2][0],
						s[2][1],
						s[3][0],
						s[3][1]
					]
				});
			}
			if (e && 2 === e.length) {
				var u = n.maxRandomnessOffset;
				a.push({
					op: "lineTo",
					data: [e[0] + F(u, n), e[1] + F(u, n)]
				});
			}
		} else 3 === r ? (a.push({
			op: "move",
			data: [t[1][0], t[1][1]]
		}), a.push({
			op: "bcurveTo",
			data: [
				t[1][0],
				t[1][1],
				t[2][0],
				t[2][1],
				t[2][0],
				t[2][1]
			]
		})) : 2 === r && a.push.apply(a, Z(t[0][0], t[0][1], t[1][0], t[1][1], n, !0, !0));
		return a;
	}
	function $(t, e, n, r, a, s, o, i) {
		var h = [], u = [];
		if (0 === i.roughness) {
			t /= 4, u.push([e + r * Math.cos(-t), n + a * Math.sin(-t)]);
			for (var p = 0; p <= 2 * Math.PI; p += t) {
				var l = [e + r * Math.cos(p), n + a * Math.sin(p)];
				h.push(l), u.push(l);
			}
			u.push([e + r * Math.cos(0), n + a * Math.sin(0)]), u.push([e + r * Math.cos(t), n + a * Math.sin(t)]);
		} else {
			var c = F(.5, i) - Math.PI / 2;
			u.push([F(s, i) + e + .9 * r * Math.cos(c - t), F(s, i) + n + .9 * a * Math.sin(c - t)]);
			var f = 2 * Math.PI + c - .01;
			for (p = c; p < f; p += t) {
				l = [F(s, i) + e + r * Math.cos(p), F(s, i) + n + a * Math.sin(p)];
				h.push(l), u.push(l);
			}
			u.push([F(s, i) + e + r * Math.cos(c + 2 * Math.PI + .5 * o), F(s, i) + n + a * Math.sin(c + 2 * Math.PI + .5 * o)]), u.push([F(s, i) + e + .98 * r * Math.cos(c + o), F(s, i) + n + .98 * a * Math.sin(c + o)]), u.push([F(s, i) + e + .9 * r * Math.cos(c + .5 * o), F(s, i) + n + .9 * a * Math.sin(c + .5 * o)]);
		}
		return [u, h];
	}
	function N(t, e, n, r, a, s, o, i, h) {
		var u = s + F(.1, h), p = [];
		p.push([F(i, h) + e + .9 * r * Math.cos(u - t), F(i, h) + n + .9 * a * Math.sin(u - t)]);
		for (var l = u; l <= o; l += t) p.push([F(i, h) + e + r * Math.cos(l), F(i, h) + n + a * Math.sin(l)]);
		return p.push([e + r * Math.cos(o), n + a * Math.sin(o)]), p.push([e + r * Math.cos(o), n + a * Math.sin(o)]), H(p, null, h);
	}
	function B(t, e, n, r, a, s, o, i) {
		for (var h = [], u = [i.maxRandomnessOffset || 1, (i.maxRandomnessOffset || 1) + .3], p = [0, 0], l = i.disableMultiStroke ? 1 : 2, c = i.preserveVertices, f = 0; f < l; f++) 0 === f ? h.push({
			op: "move",
			data: [o[0], o[1]]
		}) : h.push({
			op: "move",
			data: [o[0] + (c ? 0 : F(u[0], i)), o[1] + (c ? 0 : F(u[0], i))]
		}), p = c ? [a, s] : [a + F(u[f], i), s + F(u[f], i)], h.push({
			op: "bcurveTo",
			data: [
				t + F(u[f], i),
				e + F(u[f], i),
				n + F(u[f], i),
				r + F(u[f], i),
				p[0],
				p[1]
			]
		});
		return h;
	}
	function J(t) {
		return [...t];
	}
	function K(t, e = 0) {
		const n = t.length;
		if (n < 3) throw new Error("A curve must have at least three points.");
		const r = [];
		if (3 === n) r.push(J(t[0]), J(t[1]), J(t[2]), J(t[2]));
		else {
			const n = [];
			n.push(t[0], t[0]);
			for (let e = 1; e < t.length; e++) n.push(t[e]), e === t.length - 1 && n.push(t[e]);
			const a = [], s = 1 - e;
			r.push(J(n[0]));
			for (let t = 1; t + 2 < n.length; t++) {
				const e = n[t];
				a[0] = [e[0], e[1]], a[1] = [e[0] + (s * n[t + 1][0] - s * n[t - 1][0]) / 6, e[1] + (s * n[t + 1][1] - s * n[t - 1][1]) / 6], a[2] = [n[t + 1][0] + (s * n[t][0] - s * n[t + 2][0]) / 6, n[t + 1][1] + (s * n[t][1] - s * n[t + 2][1]) / 6], a[3] = [n[t + 1][0], n[t + 1][1]], r.push(a[1], a[2], a[3]);
			}
		}
		return r;
	}
	function U(t, e) {
		return Math.pow(t[0] - e[0], 2) + Math.pow(t[1] - e[1], 2);
	}
	function X(t, e, n) {
		const r = U(e, n);
		if (0 === r) return U(t, e);
		let a = ((t[0] - e[0]) * (n[0] - e[0]) + (t[1] - e[1]) * (n[1] - e[1])) / r;
		return a = Math.max(0, Math.min(1, a)), U(t, Y(e, n, a));
	}
	function Y(t, e, n) {
		return [t[0] + (e[0] - t[0]) * n, t[1] + (e[1] - t[1]) * n];
	}
	function tt(t, e, n, r) {
		const a = r || [];
		if (function(t, e) {
			const n = t[e + 0], r = t[e + 1], a = t[e + 2], s = t[e + 3];
			let o = 3 * r[0] - 2 * n[0] - s[0];
			o *= o;
			let i = 3 * r[1] - 2 * n[1] - s[1];
			i *= i;
			let h = 3 * a[0] - 2 * s[0] - n[0];
			h *= h;
			let u = 3 * a[1] - 2 * s[1] - n[1];
			return u *= u, o < h && (o = h), i < u && (i = u), o + i;
		}(t, e) < n) {
			const n = t[e + 0];
			if (a.length) (s = a[a.length - 1], o = n, Math.sqrt(U(s, o))) > 1 && a.push(n);
			else a.push(n);
			a.push(t[e + 3]);
		} else {
			const r = .5, s = t[e + 0], o = t[e + 1], i = t[e + 2], h = t[e + 3], u = Y(s, o, r), p = Y(o, i, r), l = Y(i, h, r), c = Y(u, p, r), f = Y(p, l, r), d = Y(c, f, r);
			tt([
				s,
				u,
				c,
				d
			], 0, n, a), tt([
				d,
				f,
				l,
				h
			], 0, n, a);
		}
		var s, o;
		return a;
	}
	function et(t, e) {
		return nt(t, 0, t.length, e);
	}
	function nt(t, e, n, r, a) {
		const s = a || [], o = t[e], i = t[n - 1];
		let h = 0, u = 1;
		for (let r = e + 1; r < n - 1; ++r) {
			const e = X(t[r], o, i);
			e > h && (h = e, u = r);
		}
		return Math.sqrt(h) > r ? (nt(t, e, u + 1, r, s), nt(t, u, n, r, s)) : (s.length || s.push(o), s.push(i)), s;
	}
	function rt(t, e = .15, n) {
		const r = [], a = (t.length - 1) / 3;
		for (let n = 0; n < a; n++) tt(t, 3 * n, e, r);
		return n && n > 0 ? nt(r, 0, r.length, n) : r;
	}
	var at = "none";
	var st = function() {
		function t(t) {
			this.defaultOptions = {
				maxRandomnessOffset: 2,
				roughness: 1,
				bowing: 1,
				stroke: "#000",
				strokeWidth: 1,
				curveTightness: 0,
				curveFitting: .95,
				curveStepCount: 9,
				fillStyle: "hachure",
				fillWeight: -1,
				hachureAngle: -41,
				hachureGap: -1,
				dashOffset: -1,
				dashGap: -1,
				zigzagOffset: -1,
				seed: 0,
				disableMultiStroke: !1,
				disableMultiStrokeFill: !1,
				preserveVertices: !1,
				fillShapeRoughnessGain: .8
			}, this.config = t || {}, this.config.options && (this.defaultOptions = this._o(this.config.options));
		}
		return t.newSeed = function() {
			return Math.floor(Math.random() * Math.pow(2, 31));
		}, t.prototype._o = function(t) {
			return t ? Object.assign({}, this.defaultOptions, t) : this.defaultOptions;
		}, t.prototype._d = function(t, e, n) {
			return {
				shape: t,
				sets: e || [],
				options: n || this.defaultOptions
			};
		}, t.prototype.line = function(t, e, n, r, a) {
			var s = this._o(a);
			return this._d("line", [T(t, e, n, r, s)], s);
		}, t.prototype.rectangle = function(t, e, n, r, a) {
			var s = this._o(a), o = [], i = D(t, e, n, r, s);
			if (s.fill) {
				var h = [
					[t, e],
					[t + n, e],
					[t + n, e + r],
					[t, e + r]
				];
				"solid" === s.fillStyle ? o.push(E([h], s)) : o.push(G([h], s));
			}
			return s.stroke !== at && o.push(i), this._d("rectangle", o, s);
		}, t.prototype.ellipse = function(t, e, n, r, a) {
			var s = this._o(a), o = [], i = I(n, r, s), h = C(t, e, s, i);
			if (s.fill) if ("solid" === s.fillStyle) {
				var u = C(t, e, s, i).opset;
				u.type = "fillPath", o.push(u);
			} else o.push(G([h.estimatedPoints], s));
			return s.stroke !== at && o.push(h.opset), this._d("ellipse", o, s);
		}, t.prototype.circle = function(t, e, n, r) {
			var a = this.ellipse(t, e, n, n, r);
			return a.shape = "circle", a;
		}, t.prototype.linearPath = function(t, e) {
			var n = this._o(e);
			return this._d("linearPath", [_(t, !1, n)], n);
		}, t.prototype.arc = function(t, e, r, a, s, o, i, h) {
			void 0 === i && (i = !1);
			var u = this._o(h), p = [], l = z(t, e, r, a, s, o, i, !0, u);
			if (i && u.fill) if ("solid" === u.fillStyle) {
				var c = n({}, u);
				c.disableMultiStroke = !0;
				var f = z(t, e, r, a, s, o, !0, !1, c);
				f.type = "fillPath", p.push(f);
			} else p.push(function(t, e, n, r, a, s, o) {
				var i = t, h = e, u = Math.abs(n / 2), p = Math.abs(r / 2);
				u += F(.01 * u, o), p += F(.01 * p, o);
				for (var l = a, c = s; l < 0;) l += 2 * Math.PI, c += 2 * Math.PI;
				c - l > 2 * Math.PI && (l = 0, c = 2 * Math.PI);
				for (var f = (c - l) / o.curveStepCount, d = [], g = l; g <= c; g += f) d.push([i + u * Math.cos(g), h + p * Math.sin(g)]);
				return d.push([i + u * Math.cos(c), h + p * Math.sin(c)]), d.push([i, h]), G([d], o);
			}(t, e, r, a, s, o, u));
			return u.stroke !== at && p.push(l), this._d("arc", p, u);
		}, t.prototype.curve = function(t, e) {
			var r = this._o(e), a = [], s = A(t, r);
			if (r.fill && r.fill !== at) if ("solid" === r.fillStyle) {
				var o = A(t, n(n({}, r), {
					disableMultiStroke: !0,
					roughness: r.roughness ? r.roughness + r.fillShapeRoughnessGain : 0
				}));
				a.push({
					type: "fillPath",
					ops: this._mergedShape(o.ops)
				});
			} else {
				var i = [], h = t;
				if (h.length) for (var u = 0, p = "number" == typeof h[0][0] ? [h] : h; u < p.length; u++) {
					var l = p[u];
					l.length < 3 ? i.push.apply(i, l) : 3 === l.length ? i.push.apply(i, rt(K([
						l[0],
						l[0],
						l[1],
						l[2]
					]), 10, (1 + r.roughness) / 2)) : i.push.apply(i, rt(K(l), 10, (1 + r.roughness) / 2));
				}
				i.length && a.push(G([i], r));
			}
			return r.stroke !== at && a.push(s), this._d("curve", a, r);
		}, t.prototype.polygon = function(t, e) {
			var n = this._o(e), r = [], a = _(t, !0, n);
			return n.fill && ("solid" === n.fillStyle ? r.push(E([t], n)) : r.push(G([t], n))), n.stroke !== at && r.push(a), this._d("polygon", r, n);
		}, t.prototype.path = function(t, e) {
			var r = this._o(e), a = [];
			if (!t) return this._d("path", a, r);
			t = (t || "").replace(/\n/g, " ").replace(/(-\s)/g, "-").replace("/(ss)/g", " ");
			var s = r.fill && "transparent" !== r.fill && r.fill !== at, o = r.stroke !== at, i = !!(r.simplification && r.simplification < 1), h = function(t, e, n) {
				const r = x(P(w(t))), a = [];
				let s = [], o = [0, 0], i = [];
				const h = () => {
					i.length >= 4 && s.push(...rt(i, e)), i = [];
				}, u = () => {
					h(), s.length && (a.push(s), s = []);
				};
				for (const { key: t, data: e } of r) switch (t) {
					case "M":
						u(), o = [e[0], e[1]], s.push(o);
						break;
					case "L":
						h(), s.push([e[0], e[1]]);
						break;
					case "C":
						if (!i.length) {
							const t = s.length ? s[s.length - 1] : o;
							i.push([t[0], t[1]]);
						}
						i.push([e[0], e[1]]), i.push([e[2], e[3]]), i.push([e[4], e[5]]);
						break;
					case "Z": h(), s.push([o[0], o[1]]);
				}
				if (u(), !n) return a;
				const p = [];
				for (const t of a) {
					const e = et(t, n);
					e.length && p.push(e);
				}
				return p;
			}(t, 1, i ? 4 - 4 * (r.simplification || 1) : (1 + r.roughness) / 2), u = W(t, r);
			if (s) if ("solid" === r.fillStyle) if (1 === h.length) {
				var p = W(t, n(n({}, r), {
					disableMultiStroke: !0,
					roughness: r.roughness ? r.roughness + r.fillShapeRoughnessGain : 0
				}));
				a.push({
					type: "fillPath",
					ops: this._mergedShape(p.ops)
				});
			} else a.push(E(h, r));
			else a.push(G(h, r));
			return o && (i ? h.forEach((function(t) {
				a.push(_(t, !1, r));
			})) : a.push(u)), this._d("path", a, r);
		}, t.prototype.opsToPath = function(t, e) {
			for (var n = "", r = 0, a = t.ops; r < a.length; r++) {
				var s = a[r], o = "number" == typeof e && e >= 0 ? s.data.map((function(t) {
					return +t.toFixed(e);
				})) : s.data;
				switch (s.op) {
					case "move":
						n += "M".concat(o[0], " ").concat(o[1], " ");
						break;
					case "bcurveTo":
						n += "C".concat(o[0], " ").concat(o[1], ", ").concat(o[2], " ").concat(o[3], ", ").concat(o[4], " ").concat(o[5], " ");
						break;
					case "lineTo": n += "L".concat(o[0], " ").concat(o[1], " ");
				}
			}
			return n.trim();
		}, t.prototype.toPaths = function(t) {
			for (var e = t.sets || [], n = t.options || this.defaultOptions, r = [], a = 0, s = e; a < s.length; a++) {
				var o = s[a], i = null;
				switch (o.type) {
					case "path":
						i = {
							d: this.opsToPath(o),
							stroke: n.stroke,
							strokeWidth: n.strokeWidth,
							fill: at
						};
						break;
					case "fillPath":
						i = {
							d: this.opsToPath(o),
							stroke: at,
							strokeWidth: 0,
							fill: n.fill || at
						};
						break;
					case "fillSketch": i = this.fillSketch(o, n);
				}
				i && r.push(i);
			}
			return r;
		}, t.prototype.fillSketch = function(t, e) {
			var n = e.fillWeight;
			return n < 0 && (n = e.strokeWidth / 2), {
				d: this.opsToPath(t),
				stroke: e.fill || at,
				strokeWidth: n,
				fill: at
			};
		}, t.prototype._mergedShape = function(t) {
			return t.filter((function(t, e) {
				return 0 === e || "move" !== t.op;
			}));
		}, t;
	}();
	var ot = function() {
		function t(t, e) {
			this.canvas = t, this.ctx = this.canvas.getContext("2d"), this.gen = new st(e);
		}
		return t.prototype.draw = function(t) {
			for (var e = t.sets || [], n = t.options || this.getDefaultOptions(), r = this.ctx, a = t.options.fixedDecimalPlaceDigits, s = 0, o = e; s < o.length; s++) {
				var i = o[s];
				switch (i.type) {
					case "path":
						r.save(), r.strokeStyle = "none" === n.stroke ? "transparent" : n.stroke, r.lineWidth = n.strokeWidth, n.strokeLineDash && r.setLineDash(n.strokeLineDash), n.strokeLineDashOffset && (r.lineDashOffset = n.strokeLineDashOffset), this._drawToContext(r, i, a), r.restore();
						break;
					case "fillPath":
						r.save(), r.fillStyle = n.fill || "";
						var h = "curve" === t.shape || "polygon" === t.shape || "path" === t.shape ? "evenodd" : "nonzero";
						this._drawToContext(r, i, a, h), r.restore();
						break;
					case "fillSketch": this.fillSketch(r, i, n);
				}
			}
		}, t.prototype.fillSketch = function(t, e, n) {
			var r = n.fillWeight;
			r < 0 && (r = n.strokeWidth / 2), t.save(), n.fillLineDash && t.setLineDash(n.fillLineDash), n.fillLineDashOffset && (t.lineDashOffset = n.fillLineDashOffset), t.strokeStyle = n.fill || "", t.lineWidth = r, this._drawToContext(t, e, n.fixedDecimalPlaceDigits), t.restore();
		}, t.prototype._drawToContext = function(t, e, n, r) {
			void 0 === r && (r = "nonzero"), t.beginPath();
			for (var a = 0, s = e.ops; a < s.length; a++) {
				var o = s[a], i = "number" == typeof n && n >= 0 ? o.data.map((function(t) {
					return +t.toFixed(n);
				})) : o.data;
				switch (o.op) {
					case "move":
						t.moveTo(i[0], i[1]);
						break;
					case "bcurveTo":
						t.bezierCurveTo(i[0], i[1], i[2], i[3], i[4], i[5]);
						break;
					case "lineTo": t.lineTo(i[0], i[1]);
				}
			}
			"fillPath" === e.type ? t.fill(r) : t.stroke();
		}, Object.defineProperty(t.prototype, "generator", {
			get: function() {
				return this.gen;
			},
			enumerable: !1,
			configurable: !0
		}), t.prototype.getDefaultOptions = function() {
			return this.gen.defaultOptions;
		}, t.prototype.line = function(t, e, n, r, a) {
			var s = this.gen.line(t, e, n, r, a);
			return this.draw(s), s;
		}, t.prototype.rectangle = function(t, e, n, r, a) {
			var s = this.gen.rectangle(t, e, n, r, a);
			return this.draw(s), s;
		}, t.prototype.ellipse = function(t, e, n, r, a) {
			var s = this.gen.ellipse(t, e, n, r, a);
			return this.draw(s), s;
		}, t.prototype.circle = function(t, e, n, r) {
			var a = this.gen.circle(t, e, n, r);
			return this.draw(a), a;
		}, t.prototype.linearPath = function(t, e) {
			var n = this.gen.linearPath(t, e);
			return this.draw(n), n;
		}, t.prototype.polygon = function(t, e) {
			var n = this.gen.polygon(t, e);
			return this.draw(n), n;
		}, t.prototype.arc = function(t, e, n, r, a, s, o, i) {
			void 0 === o && (o = !1);
			var h = this.gen.arc(t, e, n, r, a, s, o, i);
			return this.draw(h), h;
		}, t.prototype.curve = function(t, e) {
			var n = this.gen.curve(t, e);
			return this.draw(n), n;
		}, t.prototype.path = function(t, e) {
			var n = this.gen.path(t, e);
			return this.draw(n), n;
		}, t;
	}();
	var it = "http://www.w3.org/2000/svg";
	var ht = function() {
		function t(t, e) {
			this.svg = t, this.gen = new st(e);
		}
		return t.prototype.draw = function(t) {
			for (var e = t.sets || [], n = t.options || this.getDefaultOptions(), r = this.svg.ownerDocument || window.document, a = r.createElementNS(it, "g"), s = t.options.fixedDecimalPlaceDigits, o = 0, i = e; o < i.length; o++) {
				var h = i[o], u = null;
				switch (h.type) {
					case "path":
						(u = r.createElementNS(it, "path")).setAttribute("d", this.opsToPath(h, s)), u.setAttribute("stroke", n.stroke), u.setAttribute("stroke-width", n.strokeWidth + ""), u.setAttribute("fill", "none"), n.strokeLineDash && u.setAttribute("stroke-dasharray", n.strokeLineDash.join(" ").trim()), n.strokeLineDashOffset && u.setAttribute("stroke-dashoffset", "".concat(n.strokeLineDashOffset));
						break;
					case "fillPath":
						(u = r.createElementNS(it, "path")).setAttribute("d", this.opsToPath(h, s)), u.setAttribute("stroke", "none"), u.setAttribute("stroke-width", "0"), u.setAttribute("fill", n.fill || ""), "curve" !== t.shape && "polygon" !== t.shape || u.setAttribute("fill-rule", "evenodd");
						break;
					case "fillSketch": u = this.fillSketch(r, h, n);
				}
				u && a.appendChild(u);
			}
			return a;
		}, t.prototype.fillSketch = function(t, e, n) {
			var r = n.fillWeight;
			r < 0 && (r = n.strokeWidth / 2);
			var a = t.createElementNS(it, "path");
			return a.setAttribute("d", this.opsToPath(e, n.fixedDecimalPlaceDigits)), a.setAttribute("stroke", n.fill || ""), a.setAttribute("stroke-width", r + ""), a.setAttribute("fill", "none"), n.fillLineDash && a.setAttribute("stroke-dasharray", n.fillLineDash.join(" ").trim()), n.fillLineDashOffset && a.setAttribute("stroke-dashoffset", "".concat(n.fillLineDashOffset)), a;
		}, Object.defineProperty(t.prototype, "generator", {
			get: function() {
				return this.gen;
			},
			enumerable: !1,
			configurable: !0
		}), t.prototype.getDefaultOptions = function() {
			return this.gen.defaultOptions;
		}, t.prototype.opsToPath = function(t, e) {
			return this.gen.opsToPath(t, e);
		}, t.prototype.line = function(t, e, n, r, a) {
			var s = this.gen.line(t, e, n, r, a);
			return this.draw(s);
		}, t.prototype.rectangle = function(t, e, n, r, a) {
			var s = this.gen.rectangle(t, e, n, r, a);
			return this.draw(s);
		}, t.prototype.ellipse = function(t, e, n, r, a) {
			var s = this.gen.ellipse(t, e, n, r, a);
			return this.draw(s);
		}, t.prototype.circle = function(t, e, n, r) {
			var a = this.gen.circle(t, e, n, r);
			return this.draw(a);
		}, t.prototype.linearPath = function(t, e) {
			var n = this.gen.linearPath(t, e);
			return this.draw(n);
		}, t.prototype.polygon = function(t, e) {
			var n = this.gen.polygon(t, e);
			return this.draw(n);
		}, t.prototype.arc = function(t, e, n, r, a, s, o, i) {
			void 0 === o && (o = !1);
			var h = this.gen.arc(t, e, n, r, a, s, o, i);
			return this.draw(h);
		}, t.prototype.curve = function(t, e) {
			var n = this.gen.curve(t, e);
			return this.draw(n);
		}, t.prototype.path = function(t, e) {
			var n = this.gen.path(t, e);
			return this.draw(n);
		}, t;
	}();
	module.exports = {
		canvas: function(t, e) {
			return new ot(t, e);
		},
		svg: function(t, e) {
			return new ht(t, e);
		},
		generator: function(t) {
			return new st(t);
		},
		newSeed: function() {
			return st.newSeed();
		}
	};
})))(), 1)).default.generator();
function drawableToPaths(drawable, dash) {
	return generator.toPaths(drawable).map((info) => ({
		d: info.d,
		stroke: info.stroke ?? "none",
		strokeWidth: info.strokeWidth ?? 1.5,
		fill: info.fill ?? "none",
		strokeLineDash: dash
	}));
}
function buildRoundedRectPath(x, y, w, h, r = 10) {
	const cr = Math.min(r, w / 2, h / 2);
	return [
		`M ${x + cr} ${y}`,
		`L ${x + w - cr} ${y}`,
		`Q ${x + w} ${y} ${x + w} ${y + cr}`,
		`L ${x + w} ${y + h - cr}`,
		`Q ${x + w} ${y + h} ${x + w - cr} ${y + h}`,
		`L ${x + cr} ${y + h}`,
		`Q ${x} ${y + h} ${x} ${y + h - cr}`,
		`L ${x} ${y + cr}`,
		`Q ${x} ${y} ${x + cr} ${y}`,
		"Z"
	].join(" ");
}
function generateNodeSketchPaths(width, height, fill, stroke, seed) {
	const pathD = buildRoundedRectPath(0, 0, width, height, 12);
	const options = {
		seed,
		roughness: 1.05,
		bowing: .9,
		stroke,
		strokeWidth: 1.75,
		fill,
		fillStyle: "solid",
		disableMultiStroke: false
	};
	return drawableToPaths(generator.path(pathD, options));
}
function generateGroupSketchPaths(width, height, fill, stroke, seed, dashed) {
	const pathD = buildRoundedRectPath(0, 0, width, height, 14);
	const options = {
		seed,
		roughness: 1.15,
		bowing: .85,
		stroke,
		strokeWidth: 1.65,
		fill,
		fillStyle: "solid",
		strokeLineDash: dashed ? [8, 6] : void 0
	};
	return drawableToPaths(generator.path(pathD, options), dashed ? [8, 6] : void 0);
}
function generateNoteSketchPaths(width, height, fill, stroke, seed) {
	const pathD = buildRoundedRectPath(0, 0, width, height, 8);
	const options = {
		seed,
		roughness: .95,
		bowing: .8,
		stroke,
		strokeWidth: 1.45,
		fill,
		fillStyle: "solid"
	};
	return drawableToPaths(generator.path(pathD, options));
}
function generateEdgeSketchPaths(geom, stroke, seed, dashed, arrowHead) {
	const dash = dashed ? [7, 5] : void 0;
	const lineOptions = {
		seed,
		roughness: .95,
		bowing: .9,
		stroke,
		strokeWidth: 1.85,
		strokeLineDash: dash
	};
	const paths = drawableToPaths(generator.path(geom.svgPath, lineOptions), dash);
	const arrowOptions = {
		seed: seed + 17,
		roughness: .8,
		bowing: .6,
		stroke,
		strokeWidth: 1.85
	};
	if (arrowHead === "end" || arrowHead === "both") {
		const [ep1, ep2] = getArrowheadPoints(geom.end, geom.endAngle, 12, .45);
		const endArrowPath = `M ${ep1.x} ${ep1.y} L ${geom.end.x} ${geom.end.y} L ${ep2.x} ${ep2.y}`;
		paths.push(...drawableToPaths(generator.path(endArrowPath, arrowOptions)));
	}
	if (arrowHead === "both") {
		const [sp1, sp2] = getArrowheadPoints(geom.start, geom.startAngle, 12, .45);
		const startArrowPath = `M ${sp1.x} ${sp1.y} L ${geom.start.x} ${geom.start.y} L ${sp2.x} ${sp2.y}`;
		paths.push(...drawableToPaths(generator.path(startArrowPath, {
			...arrowOptions,
			seed: seed + 31
		})));
	}
	return paths;
}
// src/utils/diagramCodec.ts
const VALID_THEMES = /* @__PURE__ */ new Set([
	"slate",
	"indigo",
	"emerald",
	"amber",
	"rose",
	"sky",
	"violet"
]);
const VALID_PROVIDERS = /* @__PURE__ */ new Set([
	"generic",
	"aws",
	"gcp",
	"azure",
	"k8s"
]);
const VALID_ANCHORS = /* @__PURE__ */ new Set([
	"top",
	"right",
	"bottom",
	"left"
]);
const VALID_GROUP_KINDS = /* @__PURE__ */ new Set([
	"vpc",
	"subnet-public",
	"subnet-private",
	"cluster"
]);
const VALID_ROUTINGS = /* @__PURE__ */ new Set([
	"curved",
	"straight",
	"orthogonal"
]);
const VALID_ARROWS = /* @__PURE__ */ new Set([
	"end",
	"both",
	"none"
]);
function escapeXml(value) {
	return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function buildSvgFontFaceCss(sketchFontDataUrl, monoFontDataUrl) {
	const rules = [];
	if (sketchFontDataUrl) rules.push(`@font-face{font-family:"Architects Daughter";font-style:normal;font-weight:400;src:url("${sketchFontDataUrl}") format("woff2");}`);
	if (monoFontDataUrl) rules.push(`@font-face{font-family:"JetBrains Mono";font-style:normal;font-weight:400;src:url("${monoFontDataUrl}") format("woff2");}`);
	return rules.join("\n");
}
function makeUniqueId(candidate, fallbackPrefix, idx, used) {
	const base = typeof candidate === "string" && candidate.trim() ? candidate.trim() : `${fallbackPrefix}-${idx}`;
	let id = base;
	let suffix = 1;
	while (used.has(id)) id = `${base}-${suffix++}`;
	used.add(id);
	return id;
}
function parseAndValidateDiagramJson(rawText) {
	let parsed;
	try {
		parsed = JSON.parse(rawText);
	} catch {
		return {
			ok: false,
			error: "File bukan format JSON yang valid."
		};
	}
	if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {
		ok: false,
		error: "Struktur dokumen JSON tidak dikenali."
	};
	const obj = parsed;
	if (!Array.isArray(obj.nodes) || !Array.isArray(obj.edges)) return {
		ok: false,
		error: "File JSON harus memiliki properti \"nodes\" dan \"edges\"."
	};
	const usedGroupIds = /* @__PURE__ */ new Set();
	const groupIdRemap = /* @__PURE__ */ new Map();
	const groups = (Array.isArray(obj.groups) ? obj.groups.filter((g) => Boolean(g && typeof g === "object")) : []).map((g, idx) => {
		const rawId = typeof g.id === "string" && g.id.trim() ? g.id.trim() : "";
		const id = makeUniqueId(g.id, "grp-imp", idx, usedGroupIds);
		if (rawId && !groupIdRemap.has(rawId)) groupIdRemap.set(rawId, id);
		return {
			id,
			kind: VALID_GROUP_KINDS.has(g.kind) ? g.kind : "vpc",
			label: typeof g.label === "string" ? g.label : "VPC Network",
			meta: typeof g.meta === "string" ? g.meta : "",
			x: typeof g.x === "number" && Number.isFinite(g.x) ? g.x : 100,
			y: typeof g.y === "number" && Number.isFinite(g.y) ? g.y : 100,
			width: typeof g.width === "number" && Number.isFinite(g.width) && g.width >= 160 ? g.width : 360,
			height: typeof g.height === "number" && Number.isFinite(g.height) && g.height >= 120 ? g.height : 240,
			colorTheme: VALID_THEMES.has(g.colorTheme) ? g.colorTheme : "indigo",
			seed: typeof g.seed === "number" && Number.isFinite(g.seed) ? g.seed : randomSeed(),
			parentId: typeof g.parentId === "string" ? g.parentId : void 0,
			locked: Boolean(g.locked)
		};
	});
	const validGroupIds = new Set(groups.map((g) => g.id));
	for (const g of groups) if (g.parentId) {
		const mapped = groupIdRemap.get(g.parentId) ?? g.parentId;
		g.parentId = mapped !== g.id && validGroupIds.has(mapped) ? mapped : void 0;
	}
	const usedNodeIds = /* @__PURE__ */ new Set();
	const nodeIdRemap = /* @__PURE__ */ new Map();
	const nodes = obj.nodes.filter((n) => Boolean(n && typeof n === "object")).map((n, idx) => {
		const rawId = typeof n.id === "string" && n.id.trim() ? n.id.trim() : "";
		const id = makeUniqueId(n.id, "node-imp", idx, usedNodeIds);
		if (rawId && !nodeIdRemap.has(rawId)) nodeIdRemap.set(rawId, id);
		const rawParent = typeof n.parentId === "string" ? groupIdRemap.get(n.parentId) ?? n.parentId : void 0;
		return {
			id,
			type: typeof n.type === "string" ? n.type : "server",
			provider: VALID_PROVIDERS.has(n.provider) ? n.provider : "generic",
			label: typeof n.label === "string" ? n.label : "Component",
			sublabel: typeof n.sublabel === "string" ? n.sublabel : "",
			iconKey: typeof n.iconKey === "string" && ICON_PATHS[n.iconKey] ? n.iconKey : "server",
			x: typeof n.x === "number" && Number.isFinite(n.x) ? n.x : 120 + idx * 40,
			y: typeof n.y === "number" && Number.isFinite(n.y) ? n.y : 120 + idx * 30,
			width: typeof n.width === "number" && Number.isFinite(n.width) && n.width >= 110 ? n.width : 168,
			height: typeof n.height === "number" && Number.isFinite(n.height) && n.height >= 60 ? n.height : 76,
			colorTheme: VALID_THEMES.has(n.colorTheme) ? n.colorTheme : "slate",
			seed: typeof n.seed === "number" && Number.isFinite(n.seed) ? n.seed : randomSeed(),
			parentId: rawParent && validGroupIds.has(rawParent) ? rawParent : void 0,
			locked: Boolean(n.locked)
		};
	});
	const usedTextIds = /* @__PURE__ */ new Set();
	const texts = Array.isArray(obj.texts) ? obj.texts.filter((t) => Boolean(t && typeof t === "object")).map((t, idx) => {
		const rawParent = typeof t.parentId === "string" ? groupIdRemap.get(t.parentId) ?? t.parentId : void 0;
		return {
			id: makeUniqueId(t.id, "txt-imp", idx, usedTextIds),
			text: typeof t.text === "string" ? t.text : "Catatan",
			variant: t.variant === "text" ? "text" : "note",
			x: typeof t.x === "number" && Number.isFinite(t.x) ? t.x : 120,
			y: typeof t.y === "number" && Number.isFinite(t.y) ? t.y : 120,
			width: typeof t.width === "number" && Number.isFinite(t.width) && t.width >= 100 ? t.width : 180,
			height: typeof t.height === "number" && Number.isFinite(t.height) && t.height >= 44 ? t.height : 72,
			colorTheme: VALID_THEMES.has(t.colorTheme) ? t.colorTheme : "amber",
			seed: typeof t.seed === "number" && Number.isFinite(t.seed) ? t.seed : randomSeed(),
			parentId: rawParent && validGroupIds.has(rawParent) ? rawParent : void 0,
			locked: Boolean(t.locked)
		};
	}) : [];
	const validNodeIds = new Set(nodes.map((n) => n.id));
	const usedEdgeIds = /* @__PURE__ */ new Set();
	const edges = obj.edges.filter((e) => Boolean(e && typeof e === "object")).map((e, idx) => {
		const sourceKind = e.sourceKind === "group" ? "group" : "node";
		const targetKind = e.targetKind === "group" ? "group" : "node";
		const rawSrc = typeof e.sourceId === "string" ? e.sourceId : "";
		const rawTgt = typeof e.targetId === "string" ? e.targetId : "";
		const sourceId = sourceKind === "group" ? groupIdRemap.get(rawSrc) ?? rawSrc : nodeIdRemap.get(rawSrc) ?? rawSrc;
		const targetId = targetKind === "group" ? groupIdRemap.get(rawTgt) ?? rawTgt : nodeIdRemap.get(rawTgt) ?? rawTgt;
		const srcExists = sourceKind === "group" ? validGroupIds.has(sourceId) : validNodeIds.has(sourceId);
		const tgtExists = targetKind === "group" ? validGroupIds.has(targetId) : validNodeIds.has(targetId);
		if (!srcExists || !tgtExists) return null;
		if (sourceKind === targetKind && sourceId === targetId) return null;
		const routing = VALID_ROUTINGS.has(e.routing) ? e.routing : e.curveType === "straight" ? "straight" : "curved";
		const arrowHead = VALID_ARROWS.has(e.arrowHead) ? e.arrowHead : e.bidirectional ? "both" : "end";
		return {
			id: makeUniqueId(e.id, "edge-imp", idx, usedEdgeIds),
			sourceId,
			sourceKind,
			sourceAnchor: VALID_ANCHORS.has(e.sourceAnchor) ? e.sourceAnchor : "right",
			targetId,
			targetKind,
			targetAnchor: VALID_ANCHORS.has(e.targetAnchor) ? e.targetAnchor : "left",
			label: typeof e.label === "string" ? e.label : "",
			lineStyle: e.lineStyle === "dashed" ? "dashed" : "solid",
			routing,
			arrowHead,
			colorTheme: VALID_THEMES.has(e.colorTheme) ? e.colorTheme : "slate",
			seed: typeof e.seed === "number" && Number.isFinite(e.seed) ? e.seed : randomSeed()
		};
	}).filter((e) => e !== null);
	let doc = {
		version: 2,
		title: typeof obj.title === "string" && obj.title.trim() ? obj.title.trim() : "Imported Architecture",
		updatedAt: typeof obj.updatedAt === "string" ? obj.updatedAt : (/* @__PURE__ */ new Date()).toISOString(),
		groups,
		nodes,
		texts,
		edges
	};
	const incomingVersion = typeof obj.version === "number" ? obj.version : 1;
	const hasAnyParent = groups.some((g) => g.parentId) || nodes.some((n) => n.parentId);
	if (incomingVersion < 2 && !hasAnyParent && groups.length > 0) doc = inferContainment(doc);
	return {
		ok: true,
		doc
	};
}
function getExportElements(doc, selection, selectionOnly = false) {
	if (!selectionOnly || !selection || selection.length === 0) return doc;
	const selSet = new Set(selection.map((s) => `${s.kind}:${s.id}`));
	const groups = doc.groups.filter((g) => selSet.has(`group:${g.id}`));
	const nodes = doc.nodes.filter((n) => selSet.has(`node:${n.id}`));
	const texts = doc.texts.filter((t) => selSet.has(`text:${t.id}`));
	const edges = doc.edges.filter((e) => selSet.has(`edge:${e.id}`) || selSet.has(`${e.sourceKind ?? "node"}:${e.sourceId}`) && selSet.has(`${e.targetKind ?? "node"}:${e.targetId}`));
	return {
		...doc,
		groups,
		nodes,
		texts,
		edges
	};
}
function buildDiagramSvgString(doc, options, selection, embeddedFontCss = "") {
	const filteredDoc = getExportElements(doc, selection, options.selectionOnly);
	const bounds = computeDiagramBounds(filteredDoc);
	if (!bounds) return null;
	const padding = options.padding;
	const width = Math.ceil(bounds.width + padding * 2);
	const height = Math.ceil(bounds.height + padding * 2);
	const offsetX = -bounds.minX + padding;
	const offsetY = -bounds.minY + padding;
	const parts = [];
	parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`);
	if (embeddedFontCss) parts.push(`<defs><style><![CDATA[${embeddedFontCss}]]></style></defs>`);
	if (options.background === "white") parts.push(`<rect x="0" y="0" width="${width}" height="${height}" fill="#ffffff"/>`);
	parts.push(`<g transform="translate(${offsetX}, ${offsetY})">`);
	for (const group of filteredDoc.groups) {
		const theme = COLOR_THEMES[group.colorTheme] ?? COLOR_THEMES.indigo;
		const isDashed = group.kind !== "cluster";
		const paths = generateGroupSketchPaths(group.width, group.height, theme.groupFill, theme.groupStroke, group.seed, isDashed);
		parts.push(`<g transform="translate(${group.x}, ${group.y})">`);
		for (const p of paths) {
			const dashAttr = p.strokeLineDash ? ` stroke-dasharray="${p.strokeLineDash.join(" ")}"` : "";
			parts.push(`<path d="${p.d}" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"${dashAttr}/>`);
		}
		const metaPart = group.meta ? `<tspan dx="8" fill="#64748b" font-size="11" font-weight="400" font-family="'JetBrains Mono', monospace">· ${escapeXml(group.meta)}</tspan>` : "";
		parts.push(`<text x="12" y="-8" fill="${theme.stroke}" font-size="14" font-weight="600" font-family="'Architects Daughter', cursive, sans-serif">${escapeXml(group.label)}${metaPart}</text>`);
		parts.push("</g>");
	}
	for (const edge of filteredDoc.edges) {
		const src = resolveEdgeEndpoint(doc, edge.sourceId, edge.sourceKind);
		const tgt = resolveEdgeEndpoint(doc, edge.targetId, edge.targetKind);
		if (!src || !tgt) continue;
		const geom = computeEdgeGeometry(edge, src, tgt);
		const paths = generateEdgeSketchPaths(geom, (COLOR_THEMES[edge.colorTheme] ?? COLOR_THEMES.slate).stroke, edge.seed, edge.lineStyle === "dashed", edge.arrowHead);
		parts.push("<g>");
		for (const p of paths) {
			const dashAttr = p.strokeLineDash ? ` stroke-dasharray="${p.strokeLineDash.join(" ")}"` : "";
			parts.push(`<path d="${p.d}" fill="none" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"${dashAttr}/>`);
		}
		if (edge.label.trim()) {
			const labelText = edge.label.trim();
			const labelWidth = Math.max(46, labelText.length * 7.6 + 16);
			parts.push(`<g transform="translate(${geom.midpoint.x}, ${geom.midpoint.y})"><rect x="${-labelWidth / 2}" y="-11" width="${labelWidth}" height="22" rx="5" fill="#ffffff" fill-opacity="0.94" stroke="#e2e8f0" stroke-width="0.8"/><text x="0" y="1" text-anchor="middle" dominant-baseline="middle" fill="#1e293b" font-size="12.5" font-family="'Architects Daughter', cursive, sans-serif">${escapeXml(labelText)}</text></g>`);
		}
		parts.push("</g>");
	}
	for (const node of filteredDoc.nodes) {
		const theme = COLOR_THEMES[node.colorTheme] ?? COLOR_THEMES.slate;
		const paths = generateNodeSketchPaths(node.width, node.height, theme.fill, theme.stroke, node.seed);
		const iconPaths = ICON_PATHS[node.iconKey] ?? ICON_PATHS.server;
		const iconBoxSize = 36;
		const iconBoxX = 12;
		const iconBoxY = (node.height - iconBoxSize) / 2;
		const textX = 58;
		const clipId = `svg-clip-${escapeXml(node.id)}`;
		parts.push(`<g transform="translate(${node.x}, ${node.y})">`);
		for (const p of paths) parts.push(`<path d="${p.d}" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"/>`);
		parts.push(`<rect x="${iconBoxX}" y="${iconBoxY}" width="${iconBoxSize}" height="${iconBoxSize}" rx="8" fill="${theme.iconBg}"/>`);
		parts.push(`<g transform="translate(19, ${iconBoxY + 7}) scale(${22 / 24})" fill="none" stroke="${theme.iconColor}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">`);
		for (const d of iconPaths) parts.push(`<path d="${d}"/>`);
		parts.push("</g>");
		parts.push(`<clipPath id="${clipId}"><rect x="${textX}" y="6" width="${Math.max(20, node.width - textX - 10)}" height="${node.height - 12}"/></clipPath>`);
		parts.push(`<g clip-path="url(#${clipId})">`);
		parts.push(`<text x="${textX}" y="${node.sublabel ? node.height / 2 - 7 : node.height / 2 + 1}" dominant-baseline="middle" fill="#0f172a" font-size="13" font-weight="600" font-family="'Architects Daughter', cursive, sans-serif">${escapeXml(node.label)}</text>`);
		if (node.sublabel) parts.push(`<text x="${textX}" y="${node.height / 2 + 13}" dominant-baseline="middle" fill="#64748b" font-size="10.5" font-family="'JetBrains Mono', monospace">${escapeXml(node.sublabel)}</text>`);
		parts.push("</g></g>");
	}
	for (const item of filteredDoc.texts) {
		const theme = COLOR_THEMES[item.colorTheme] ?? COLOR_THEMES.amber;
		parts.push(`<g transform="translate(${item.x}, ${item.y})">`);
		if (item.variant === "note") {
			const notePaths = generateNoteSketchPaths(item.width, item.height, theme.fill, theme.stroke, item.seed);
			for (const p of notePaths) parts.push(`<path d="${p.d}" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"/>`);
		}
		const padX = item.variant === "note" ? 12 : 4;
		const padY = item.variant === "note" ? 10 : 4;
		const textColor = item.variant === "note" ? "#0f172a" : theme.stroke;
		item.text.split("\n").forEach((line, idx) => {
			parts.push(`<text x="${padX}" y="${padY + 12 + idx * 18}" fill="${textColor}" font-size="13" font-family="'Architects Daughter', cursive, sans-serif">${escapeXml(line)}</text>`);
		});
		parts.push("</g>");
	}
	parts.push("</g></svg>");
	return {
		svg: parts.join(""),
		width,
		height
	};
}
// src/utils/diagramValidation.ts
const KNOWN_COMPONENT_TYPES = new Set(CATALOG_COMPONENTS.map((c) => c.id));
function isPlainObject(val) {
	return Boolean(val && typeof val === "object" && !Array.isArray(val));
}
function isFiniteNum(val) {
	return typeof val === "number" && Number.isFinite(val);
}
function strictOverlap(a, b) {
	return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}
function isInsideParent(child, parent) {
	return child.x >= parent.x && child.y >= parent.y && child.x + child.width <= parent.x + parent.width && child.y + child.height <= parent.y + parent.height;
}
function checkBoxGeometry(item, kind, id, minW, minH, errors) {
	const { x, y, width, height } = item;
	if (!isFiniteNum(x) || !isFiniteNum(y)) {
		errors.push({
			severity: "error",
			code: "INVALID_COORDS",
			message: `${kind} "${id}" must have finite numeric x and y coordinates.`,
			elementKind: kind,
			elementId: id
		});
		return null;
	}
	if (!isFiniteNum(width) || !isFiniteNum(height) || width < minW || height < minH) {
		errors.push({
			severity: "error",
			code: "INVALID_DIMENSIONS",
			message: `${kind} "${id}" must have width >= ${minW} and height >= ${minH} (got ${String(width)}x${String(height)}).`,
			elementKind: kind,
			elementId: id
		});
		return null;
	}
	return {
		id,
		x,
		y,
		width,
		height,
		parentId: typeof item.parentId === "string" && item.parentId.trim() ? item.parentId.trim() : void 0
	};
}
function checkUniqueId(raw, kind, index, seen, errors) {
	const rawId = typeof raw.id === "string" ? raw.id.trim() : "";
	if (!rawId) {
		errors.push({
			severity: "error",
			code: "MISSING_ID",
			message: `${kind} at index ${index} is missing a non-empty string "id".`,
			elementKind: kind
		});
		return {
			id: `${kind}[${index}]`,
			unique: false
		};
	}
	if (seen.has(rawId)) {
		errors.push({
			severity: "error",
			code: "DUPLICATE_ID",
			message: `Duplicate ${kind} id "${rawId}".`,
			elementKind: kind,
			elementId: rawId
		});
		return {
			id: rawId,
			unique: false
		};
	}
	seen.add(rawId);
	return {
		id: rawId,
		unique: true
	};
}
function checkColorTheme(raw, kind, id, errors) {
	if (raw.colorTheme !== void 0 && !VALID_THEMES.has(raw.colorTheme)) errors.push({
		severity: "error",
		code: "INVALID_COLOR_THEME",
		message: `${kind} "${id}" has unknown colorTheme "${String(raw.colorTheme)}". Valid themes: ${[...VALID_THEMES].join(", ")}.`,
		elementKind: kind,
		elementId: id
	});
}
function validateDiagramJson(rawText, options = {}) {
	const errors = [];
	const warnings = [];
	let parsed;
	try {
		parsed = JSON.parse(rawText);
	} catch (err) {
		errors.push({
			severity: "error",
			code: "INVALID_JSON",
			message: `Invalid JSON: ${err instanceof Error ? err.message : "parse error"}.`,
			elementKind: "document"
		});
		return {
			ok: false,
			errors,
			warnings,
			summary: null,
			normalizedDoc: null
		};
	}
	if (!isPlainObject(parsed)) {
		errors.push({
			severity: "error",
			code: "INVALID_ROOT",
			message: "Document root must be a JSON object.",
			elementKind: "document"
		});
		return {
			ok: false,
			errors,
			warnings,
			summary: null,
			normalizedDoc: null
		};
	}
	if (!Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) {
		errors.push({
			severity: "error",
			code: "MISSING_ARRAYS",
			message: "Document must contain \"nodes\" and \"edges\" arrays.",
			elementKind: "document"
		});
		return {
			ok: false,
			errors,
			warnings,
			summary: null,
			normalizedDoc: null
		};
	}
	if (parsed.groups !== void 0 && !Array.isArray(parsed.groups)) {
		errors.push({
			severity: "error",
			code: "INVALID_GROUPS_ARRAY",
			message: "\"groups\" must be an array when provided.",
			elementKind: "document"
		});
		return {
			ok: false,
			errors,
			warnings,
			summary: null,
			normalizedDoc: null
		};
	}
	if (parsed.texts !== void 0 && !Array.isArray(parsed.texts)) {
		errors.push({
			severity: "error",
			code: "INVALID_TEXTS_ARRAY",
			message: "\"texts\" must be an array when provided.",
			elementKind: "document"
		});
		return {
			ok: false,
			errors,
			warnings,
			summary: null,
			normalizedDoc: null
		};
	}
	if (typeof parsed.version === "number" && parsed.version < 2) warnings.push({
		severity: "warning",
		code: "LEGACY_VERSION",
		message: `Document uses legacy version ${parsed.version}; version 2 is recommended.`,
		elementKind: "document"
	});
	if (typeof parsed.title !== "string" || !parsed.title.trim()) warnings.push({
		severity: "warning",
		code: "MISSING_TITLE",
		message: "Document has no non-empty \"title\"; default title will be used on import.",
		elementKind: "document"
	});
	const groupIds = /* @__PURE__ */ new Set();
	const groupBoxes = [];
	(Array.isArray(parsed.groups) ? parsed.groups : []).forEach((entry, idx) => {
		if (!isPlainObject(entry)) {
			errors.push({
				severity: "error",
				code: "INVALID_ELEMENT",
				message: `groups[${idx}] must be an object.`,
				elementKind: "group"
			});
			return;
		}
		const { id, unique } = checkUniqueId(entry, "group", idx, groupIds, errors);
		if (!VALID_GROUP_KINDS.has(entry.kind)) errors.push({
			severity: "error",
			code: "INVALID_GROUP_KIND",
			message: `group "${id}" has invalid kind "${String(entry.kind)}". Valid kinds: ${[...VALID_GROUP_KINDS].join(", ")}.`,
			elementKind: "group",
			elementId: id
		});
		if (typeof entry.label !== "string" || !entry.label.trim()) warnings.push({
			severity: "warning",
			code: "EMPTY_LABEL",
			message: `group "${id}" has an empty label.`,
			elementKind: "group",
			elementId: id
		});
		checkColorTheme(entry, "group", id, errors);
		const box = checkBoxGeometry(entry, "group", id, 160, 120, errors);
		if (box && unique) groupBoxes.push(box);
	});
	const groupParentMap = /* @__PURE__ */ new Map();
	for (const g of groupBoxes) groupParentMap.set(g.id, g.parentId);
	for (const g of groupBoxes) {
		if (!g.parentId) continue;
		if (g.parentId === g.id) errors.push({
			severity: "error",
			code: "SELF_PARENT",
			message: `group "${g.id}" cannot set parentId to itself.`,
			elementKind: "group",
			elementId: g.id
		});
		else if (!groupIds.has(g.parentId)) errors.push({
			severity: "error",
			code: "DANGLING_PARENT",
			message: `group "${g.id}" references non-existent parentId "${g.parentId}".`,
			elementKind: "group",
			elementId: g.id
		});
		else {
			const visited = /* @__PURE__ */ new Set([g.id]);
			let cur = g.parentId;
			while (cur) {
				if (visited.has(cur)) {
					errors.push({
						severity: "error",
						code: "PARENT_CYCLE",
						message: `group "${g.id}" is part of a parentId cycle.`,
						elementKind: "group",
						elementId: g.id
					});
					break;
				}
				visited.add(cur);
				cur = groupParentMap.get(cur);
			}
		}
	}
	const nodeIds = /* @__PURE__ */ new Set();
	const nodeBoxes = [];
	parsed.nodes.forEach((entry, idx) => {
		if (!isPlainObject(entry)) {
			errors.push({
				severity: "error",
				code: "INVALID_ELEMENT",
				message: `nodes[${idx}] must be an object.`,
				elementKind: "node"
			});
			return;
		}
		const { id, unique } = checkUniqueId(entry, "node", idx, nodeIds, errors);
		if (entry.provider !== void 0 && !VALID_PROVIDERS.has(entry.provider)) errors.push({
			severity: "error",
			code: "INVALID_PROVIDER",
			message: `node "${id}" has unknown provider "${String(entry.provider)}". Valid providers: ${[...VALID_PROVIDERS].join(", ")}.`,
			elementKind: "node",
			elementId: id
		});
		if (entry.iconKey !== void 0 && (typeof entry.iconKey !== "string" || !ICON_PATHS[entry.iconKey])) errors.push({
			severity: "error",
			code: "INVALID_ICON_KEY",
			message: `node "${id}" has unknown iconKey "${String(entry.iconKey)}". Valid icons: ${Object.keys(ICON_PATHS).join(", ")}.`,
			elementKind: "node",
			elementId: id
		});
		if (typeof entry.type === "string" && entry.type.trim() && !KNOWN_COMPONENT_TYPES.has(entry.type)) warnings.push({
			severity: "warning",
			code: "UNKNOWN_NODE_TYPE",
			message: `node "${id}" uses custom/unlisted type "${entry.type}" (not one of the 48 catalog component IDs).`,
			elementKind: "node",
			elementId: id
		});
		if (typeof entry.label !== "string" || !entry.label.trim()) warnings.push({
			severity: "warning",
			code: "EMPTY_LABEL",
			message: `node "${id}" has an empty label.`,
			elementKind: "node",
			elementId: id
		});
		checkColorTheme(entry, "node", id, errors);
		const box = checkBoxGeometry(entry, "node", id, 110, 60, errors);
		if (box && unique) {
			nodeBoxes.push(box);
			if (typeof entry.label === "string" && entry.label.length * 6.5 > Math.max(20, box.width - 68) && entry.label.length > 22) warnings.push({
				severity: "warning",
				code: "LABEL_MAY_CLIP",
				message: `node "${id}" label "${entry.label}" (${entry.label.length} chars) may clip inside width ${box.width}px; shorten label or increase width.`,
				elementKind: "node",
				elementId: id
			});
		}
		if (typeof entry.parentId === "string" && entry.parentId.trim() && !groupIds.has(entry.parentId.trim())) errors.push({
			severity: "error",
			code: "DANGLING_PARENT",
			message: `node "${id}" references non-existent parentId "${entry.parentId}".`,
			elementKind: "node",
			elementId: id
		});
	});
	const textIds = /* @__PURE__ */ new Set();
	const textBoxes = [];
	(Array.isArray(parsed.texts) ? parsed.texts : []).forEach((entry, idx) => {
		if (!isPlainObject(entry)) {
			errors.push({
				severity: "error",
				code: "INVALID_ELEMENT",
				message: `texts[${idx}] must be an object.`,
				elementKind: "text"
			});
			return;
		}
		const { id, unique } = checkUniqueId(entry, "text", idx, textIds, errors);
		if (entry.variant !== void 0 && entry.variant !== "note" && entry.variant !== "text") errors.push({
			severity: "error",
			code: "INVALID_TEXT_VARIANT",
			message: `text "${id}" has invalid variant "${String(entry.variant)}". Expected "note" or "text".`,
			elementKind: "text",
			elementId: id
		});
		checkColorTheme(entry, "text", id, errors);
		const box = checkBoxGeometry(entry, "text", id, 100, 44, errors);
		if (box && unique) textBoxes.push(box);
		if (typeof entry.parentId === "string" && entry.parentId.trim() && !groupIds.has(entry.parentId.trim())) errors.push({
			severity: "error",
			code: "DANGLING_PARENT",
			message: `text "${id}" references non-existent parentId "${entry.parentId}".`,
			elementKind: "text",
			elementId: id
		});
	});
	const edgeIds = /* @__PURE__ */ new Set();
	parsed.edges.forEach((entry, idx) => {
		if (!isPlainObject(entry)) {
			errors.push({
				severity: "error",
				code: "INVALID_ELEMENT",
				message: `edges[${idx}] must be an object.`,
				elementKind: "edge"
			});
			return;
		}
		const { id } = checkUniqueId(entry, "edge", idx, edgeIds, errors);
		const srcKind = entry.sourceKind === "group" ? "group" : "node";
		const tgtKind = entry.targetKind === "group" ? "group" : "node";
		if (entry.sourceKind !== void 0 && entry.sourceKind !== "node" && entry.sourceKind !== "group") errors.push({
			severity: "error",
			code: "INVALID_ENDPOINT_KIND",
			message: `edge "${id}" has invalid sourceKind "${String(entry.sourceKind)}". Expected "node" or "group".`,
			elementKind: "edge",
			elementId: id
		});
		if (entry.targetKind !== void 0 && entry.targetKind !== "node" && entry.targetKind !== "group") errors.push({
			severity: "error",
			code: "INVALID_ENDPOINT_KIND",
			message: `edge "${id}" has invalid targetKind "${String(entry.targetKind)}". Expected "node" or "group".`,
			elementKind: "edge",
			elementId: id
		});
		const srcId = typeof entry.sourceId === "string" ? entry.sourceId.trim() : "";
		const tgtId = typeof entry.targetId === "string" ? entry.targetId.trim() : "";
		const srcValid = srcKind === "group" ? groupIds.has(srcId) : nodeIds.has(srcId);
		const tgtValid = tgtKind === "group" ? groupIds.has(tgtId) : nodeIds.has(tgtId);
		if (!srcId || !srcValid) {
			const hint = srcKind === "node" && groupIds.has(srcId) ? " (hint: set \"sourceKind\": \"group\")" : "";
			errors.push({
				severity: "error",
				code: "DANGLING_EDGE_ENDPOINT",
				message: `edge "${id}" sourceId "${srcId}" does not match any ${srcKind}.${hint}`,
				elementKind: "edge",
				elementId: id
			});
		}
		if (!tgtId || !tgtValid) {
			const hint = tgtKind === "node" && groupIds.has(tgtId) ? " (hint: set \"targetKind\": \"group\")" : "";
			errors.push({
				severity: "error",
				code: "DANGLING_EDGE_ENDPOINT",
				message: `edge "${id}" targetId "${tgtId}" does not match any ${tgtKind}.${hint}`,
				elementKind: "edge",
				elementId: id
			});
		}
		if (srcId && tgtId && srcKind === tgtKind && srcId === tgtId) errors.push({
			severity: "error",
			code: "SELF_LOOP_EDGE",
			message: `edge "${id}" connects "${srcId}" to itself.`,
			elementKind: "edge",
			elementId: id
		});
		if (entry.sourceAnchor !== void 0 && !VALID_ANCHORS.has(entry.sourceAnchor)) errors.push({
			severity: "error",
			code: "INVALID_ANCHOR",
			message: `edge "${id}" has invalid sourceAnchor "${String(entry.sourceAnchor)}". Valid: ${[...VALID_ANCHORS].join(", ")}.`,
			elementKind: "edge",
			elementId: id
		});
		if (entry.targetAnchor !== void 0 && !VALID_ANCHORS.has(entry.targetAnchor)) errors.push({
			severity: "error",
			code: "INVALID_ANCHOR",
			message: `edge "${id}" has invalid targetAnchor "${String(entry.targetAnchor)}". Valid: ${[...VALID_ANCHORS].join(", ")}.`,
			elementKind: "edge",
			elementId: id
		});
		if (entry.routing !== void 0 && !VALID_ROUTINGS.has(entry.routing)) errors.push({
			severity: "error",
			code: "INVALID_ROUTING",
			message: `edge "${id}" has invalid routing "${String(entry.routing)}". Valid: ${[...VALID_ROUTINGS].join(", ")}.`,
			elementKind: "edge",
			elementId: id
		});
		if (entry.arrowHead !== void 0 && !VALID_ARROWS.has(entry.arrowHead)) errors.push({
			severity: "error",
			code: "INVALID_ARROW_HEAD",
			message: `edge "${id}" has invalid arrowHead "${String(entry.arrowHead)}". Valid: ${[...VALID_ARROWS].join(", ")}.`,
			elementKind: "edge",
			elementId: id
		});
		if (entry.lineStyle !== void 0 && entry.lineStyle !== "solid" && entry.lineStyle !== "dashed") errors.push({
			severity: "error",
			code: "INVALID_LINE_STYLE",
			message: `edge "${id}" has invalid lineStyle "${String(entry.lineStyle)}". Valid: solid, dashed.`,
			elementKind: "edge",
			elementId: id
		});
		checkColorTheme(entry, "edge", id, errors);
	});
	for (let i = 0; i < nodeBoxes.length; i++) for (let j = i + 1; j < nodeBoxes.length; j++) if (strictOverlap(nodeBoxes[i], nodeBoxes[j])) warnings.push({
		severity: "warning",
		code: "NODE_OVERLAP",
		message: `Nodes "${nodeBoxes[i].id}" and "${nodeBoxes[j].id}" overlap visually.`,
		elementKind: "node",
		elementId: nodeBoxes[i].id
	});
	const groupBoxMap = new Map(groupBoxes.map((g) => [g.id, g]));
	const isAncestor = (ancestorId, childId) => {
		const seen = /* @__PURE__ */ new Set();
		let cur = groupParentMap.get(childId);
		while (cur && !seen.has(cur)) {
			if (cur === ancestorId) return true;
			seen.add(cur);
			cur = groupParentMap.get(cur);
		}
		return false;
	};
	for (let i = 0; i < groupBoxes.length; i++) for (let j = i + 1; j < groupBoxes.length; j++) {
		const a = groupBoxes[i];
		const b = groupBoxes[j];
		if (!isAncestor(a.id, b.id) && !isAncestor(b.id, a.id) && strictOverlap(a, b)) warnings.push({
			severity: "warning",
			code: "SIBLING_GROUP_OVERLAP",
			message: `Sibling groups "${a.id}" and "${b.id}" overlap without a parent/child relationship.`,
			elementKind: "group",
			elementId: a.id
		});
	}
	const checkContainment = (item, kind, parsedGroups) => {
		if (item.parentId) {
			const parent = groupBoxMap.get(item.parentId);
			if (parent && !isInsideParent(item, parent)) warnings.push({
				severity: "warning",
				code: "OUTSIDE_PARENT_BOUNDS",
				message: `${kind} "${item.id}" extends outside its parent group "${parent.id}" bounds.`,
				elementKind: kind,
				elementId: item.id
			});
		} else if (parsedGroups.length > 0) {
			const enclosing = findSmallestContainingGroup(kind === "group" ? parsedGroups.filter((g) => g.id !== item.id && g.width * g.height > item.width * item.height) : parsedGroups, item);
			if (enclosing) warnings.push({
				severity: "warning",
				code: "MISSING_PARENT_ID",
				message: `${kind} "${item.id}" is positioned inside group "${enclosing.id}" but omits "parentId": "${enclosing.id}".`,
				elementKind: kind,
				elementId: item.id
			});
		}
	};
	const codecResult = parseAndValidateDiagramJson(rawText);
	let normalizedDoc = codecResult.ok ? codecResult.doc : null;
	if (normalizedDoc && options.autoFixContainment && normalizedDoc.groups.length > 0) normalizedDoc = inferContainment(normalizedDoc);
	if (normalizedDoc) {
		groupBoxes.forEach((g) => checkContainment(g, "group", normalizedDoc.groups));
		nodeBoxes.forEach((n) => checkContainment(n, "node", normalizedDoc.groups));
		textBoxes.forEach((t) => checkContainment(t, "text", normalizedDoc.groups));
	}
	const summary = normalizedDoc ? {
		title: normalizedDoc.title,
		version: normalizedDoc.version,
		groups: normalizedDoc.groups.length,
		nodes: normalizedDoc.nodes.length,
		texts: normalizedDoc.texts.length,
		edges: normalizedDoc.edges.length,
		bounds: computeDiagramBounds(normalizedDoc)
	} : null;
	return {
		ok: errors.length === 0,
		errors,
		warnings,
		summary,
		normalizedDoc
	};
}
// src/cli/infrasketch.ts
function parseCliArgs(argv) {
	const positional = [];
	const flags = {};
	const valueFlags = /* @__PURE__ */ new Set([
		"-o",
		"--out",
		"--output",
		"--bg",
		"--padding",
		"--provider",
		"--id"
	]);
	for (let i = 0; i < argv.length; i++) {
		const arg = argv[i];
		if (arg === "--") {
			positional.push(...argv.slice(i + 1));
			break;
		}
		if (arg.startsWith("--") && arg.includes("=")) {
			const eqIdx = arg.indexOf("=");
			flags[arg.slice(0, eqIdx)] = arg.slice(eqIdx + 1);
			continue;
		}
		if (valueFlags.has(arg)) {
			const next = argv[i + 1];
			if (next !== void 0) {
				flags[arg] = next;
				i++;
			} else flags[arg] = true;
			continue;
		}
		if (arg.length > 1 && arg.startsWith("-")) {
			flags[arg] = true;
			continue;
		}
		positional.push(arg);
	}
	return {
		positional,
		flags
	};
}
function getStringFlag(flags, ...names) {
	for (const name of names) {
		const val = flags[name];
		if (typeof val === "string") return val;
	}
}
function hasFlag(flags, ...names) {
	return names.some((n) => Boolean(flags[n]));
}
function readInputText(inputPath) {
	if (inputPath === "-") return readFileSync(0, "utf8");
	return readFileSync(resolve(inputPath), "utf8");
}
function writeOutputFile(outPath, content) {
	const abs = resolve(outPath);
	mkdirSync(dirname(abs), { recursive: true });
	writeFileSync(abs, content, "utf8");
	return abs;
}
function deriveSvgOutputPath(inputPath) {
	if (inputPath === "-") return "-";
	if (inputPath.endsWith(".infrasketch.json")) return `${inputPath.slice(0, -17)}.svg`;
	if (inputPath.endsWith(".json")) return `${inputPath.slice(0, -5)}.svg`;
	return `${inputPath}.svg`;
}
function loadEmbeddedFontCss() {
	const here = dirname(fileURLToPath(import.meta.url));
	const candidateNodeModules = [
		process.env.INFRA_SKETCH_HOME ? join(process.env.INFRA_SKETCH_HOME, "node_modules") : "",
		resolve(here, "../../../node_modules"),
		resolve(here, "../../node_modules"),
		resolve(process.cwd(), "node_modules")
	].filter(Boolean);
	const readFontDataUrl = (relPath) => {
		for (const nm of candidateNodeModules) {
			const full = join(nm, relPath);
			if (existsSync(full)) return `data:font/woff2;base64,${readFileSync(full).toString("base64")}`;
		}
		return null;
	};
	const sketchData = readFontDataUrl("@fontsource/architects-daughter/files/architects-daughter-latin-400-normal.woff2");
	const monoData = readFontDataUrl("@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2");
	return {
		css: buildSvgFontFaceCss(sketchData, monoData),
		embedded: Boolean(sketchData && monoData)
	};
}
function printJson(data, stream = process.stdout) {
	stream.write(`${JSON.stringify(data, null, 2)}\n`);
}
function fail(message, extra) {
	printJson({
		ok: false,
		error: message,
		...extra
	}, process.stderr);
	process.exit(1);
}
function handleCatalog(flags) {
	const providerArg = (getStringFlag(flags, "--provider") ?? "all").toLowerCase();
	if (providerArg !== "all" && !VALID_PROVIDERS.has(providerArg)) fail(`Unknown provider "${providerArg}". Valid: all, ${[...VALID_PROVIDERS].join(", ")}`);
	const components = providerArg === "all" ? CATALOG_COMPONENTS : CATALOG_COMPONENTS.filter((c) => c.provider === providerArg);
	if (hasFlag(flags, "--json")) {
		printJson({
			ok: true,
			defaults: {
				nodeWidth: 184,
				nodeHeight: 76,
				textWidth: 180,
				textHeight: 72,
				gridSize: 20
			},
			themes: COLOR_THEME_LIST.map((t) => ({
				id: t.id,
				label: t.label,
				stroke: t.stroke,
				fill: t.fill
			})),
			icons: ICON_LABELS,
			groups: CATALOG_GROUPS,
			components
		});
		return;
	}
	console.log("=== InfraSketch Catalog ===\n");
	console.log(`Defaults: node=184x76, text=180x72, grid=20px`);
	console.log(`Themes: ${COLOR_THEME_LIST.map((t) => t.id).join(", ")}`);
	console.log(`Icons: ${Object.keys(ICON_LABELS).join(", ")}\n`);
	console.log("Containers (groups):");
	for (const g of CATALOG_GROUPS) console.log(`  - ${g.kind} | label="${g.label}" | size=${g.defaultWidth}x${g.defaultHeight} | theme=${g.colorTheme} | meta="${g.defaultMeta}"`);
	console.log(`\nComponents (${components.length}):`);
	for (const c of components) console.log(`  - ${c.id} [${c.provider}] | label="${c.label}" (${c.defaultSublabel}) | icon=${c.iconKey} | theme=${c.colorTheme}`);
}
function handleTemplates(flags) {
	const id = getStringFlag(flags, "--id");
	const outPath = getStringFlag(flags, "-o", "--out", "--output");
	if (id) {
		const tpl = ARCHITECTURE_TEMPLATES.find((t) => t.id === id);
		if (!tpl) fail(`Unknown template "${id}". Available: ${ARCHITECTURE_TEMPLATES.map((t) => t.id).join(", ")}`);
		const doc = tpl.build();
		const json = `${JSON.stringify(doc, null, 2)}\n`;
		if (outPath && outPath !== "-") {
			const written = writeOutputFile(outPath, json);
			printJson({
				ok: true,
				template: tpl.id,
				output: written,
				counts: {
					groups: doc.groups.length,
					nodes: doc.nodes.length,
					texts: doc.texts.length,
					edges: doc.edges.length
				}
			});
		} else process.stdout.write(json);
		return;
	}
	const list = ARCHITECTURE_TEMPLATES.map((t) => {
		const d = t.build();
		return {
			id: t.id,
			name: t.name,
			description: t.description,
			counts: {
				groups: d.groups.length,
				nodes: d.nodes.length,
				texts: d.texts.length,
				edges: d.edges.length
			}
		};
	});
	if (hasFlag(flags, "--json")) {
		printJson({
			ok: true,
			templates: list
		});
		return;
	}
	console.log("=== InfraSketch Templates ===");
	for (const t of list) console.log(`  - ${t.id} (${t.name}): ${t.description} [${t.counts.groups}g, ${t.counts.nodes}n, ${t.counts.edges}e]`);
}
function handleValidate(positional, flags) {
	const inputPath = positional[0];
	if (!inputPath) fail("Usage: infrasketch validate <input.infrasketch.json|-> [--strict] [--fix] [-o <output.json>]");
	let raw;
	try {
		raw = readInputText(inputPath);
	} catch (err) {
		fail(`Cannot read "${inputPath}": ${err instanceof Error ? err.message : String(err)}`);
	}
	const strict = hasFlag(flags, "--strict");
	const fix = hasFlag(flags, "--fix");
	const outPath = getStringFlag(flags, "-o", "--out", "--output");
	const result = validateDiagramJson(raw, { autoFixContainment: fix });
	let writtenTo;
	if (fix && result.ok && result.normalizedDoc) {
		const target = outPath ?? (inputPath !== "-" ? inputPath : void 0);
		if (target) writtenTo = writeOutputFile(target, `${JSON.stringify(result.normalizedDoc, null, 2)}\n`);
	}
	const passed = result.ok && (!strict || result.warnings.length === 0);
	printJson({
		ok: passed,
		valid: result.ok,
		strict,
		fixed: Boolean(writtenTo),
		...writtenTo ? { output: writtenTo } : {},
		summary: result.summary,
		errors: result.errors,
		warnings: result.warnings
	}, passed ? process.stdout : process.stderr);
	if (!passed) process.exit(1);
}
function handleRender(positional, flags) {
	const inputPath = positional[0];
	if (!inputPath) fail("Usage: infrasketch render <input.infrasketch.json|-> [-o <output.svg|->] [--bg white|transparent] [--padding <px>] [--strict] [--no-fonts] [--fix]");
	const bgArg = (getStringFlag(flags, "--bg") ?? "white").toLowerCase();
	if (bgArg !== "white" && bgArg !== "transparent") fail(`Invalid --bg "${bgArg}". Expected "white" or "transparent".`);
	const padArg = getStringFlag(flags, "--padding");
	const padding = padArg !== void 0 ? Number(padArg) : 32;
	if (!Number.isFinite(padding) || padding < 0) fail(`Invalid --padding "${String(padArg)}". Expected a non-negative number.`);
	let raw;
	try {
		raw = readInputText(inputPath);
	} catch (err) {
		fail(`Cannot read "${inputPath}": ${err instanceof Error ? err.message : String(err)}`);
	}
	const strict = hasFlag(flags, "--strict");
	const fix = hasFlag(flags, "--fix");
	const result = validateDiagramJson(raw, { autoFixContainment: fix });
	if (!(result.ok && (!strict || result.warnings.length === 0)) || !result.normalizedDoc) {
		printJson({
			ok: false,
			error: "Validation failed before render.",
			errors: result.errors,
			warnings: result.warnings
		}, process.stderr);
		process.exit(1);
	}
	const fontInfo = hasFlag(flags, "--no-fonts") ? {
		css: "",
		embedded: false
	} : loadEmbeddedFontCss();
	const built = buildDiagramSvgString(result.normalizedDoc, {
		background: bgArg,
		padding,
		selectionOnly: false
	}, void 0, fontInfo.css);
	if (!built) fail("Cannot render empty diagram (document has no groups, nodes, texts, or edges).");
	const outArg = getStringFlag(flags, "-o", "--out", "--output") ?? deriveSvgOutputPath(inputPath);
	if (outArg === "-") {
		process.stdout.write(built.svg);
		return;
	}
	const written = writeOutputFile(outArg, built.svg);
	printJson({
		ok: true,
		input: inputPath === "-" ? "<stdin>" : resolve(inputPath),
		output: written,
		width: built.width,
		height: built.height,
		background: bgArg,
		padding,
		fontsEmbedded: fontInfo.embedded,
		summary: result.summary,
		warnings: result.warnings
	});
}
function summarizeHierarchy(doc) {
	return {
		title: doc.title,
		version: doc.version,
		bounds: computeDiagramBounds(doc),
		groups: doc.groups.map((g) => ({
			id: g.id,
			kind: g.kind,
			label: g.label,
			meta: g.meta,
			parentId: g.parentId ?? null,
			box: {
				x: g.x,
				y: g.y,
				width: g.width,
				height: g.height
			},
			colorTheme: g.colorTheme
		})),
		nodes: doc.nodes.map((n) => ({
			id: n.id,
			type: n.type,
			provider: n.provider,
			label: n.label,
			sublabel: n.sublabel,
			parentId: n.parentId ?? null,
			box: {
				x: n.x,
				y: n.y,
				width: n.width,
				height: n.height
			},
			colorTheme: n.colorTheme
		})),
		texts: doc.texts.map((t) => ({
			id: t.id,
			variant: t.variant,
			text: t.text,
			parentId: t.parentId ?? null,
			box: {
				x: t.x,
				y: t.y,
				width: t.width,
				height: t.height
			}
		})),
		edges: doc.edges.map((e) => ({
			id: e.id,
			from: `${e.sourceKind ?? "node"}:${e.sourceId}@${e.sourceAnchor}`,
			to: `${e.targetKind ?? "node"}:${e.targetId}@${e.targetAnchor}`,
			label: e.label,
			routing: e.routing,
			lineStyle: e.lineStyle,
			arrowHead: e.arrowHead
		}))
	};
}
function handleInspect(positional, flags) {
	const inputPath = positional[0];
	if (!inputPath) fail("Usage: infrasketch inspect <input.infrasketch.json|-> [--json]");
	let raw;
	try {
		raw = readInputText(inputPath);
	} catch (err) {
		fail(`Cannot read "${inputPath}": ${err instanceof Error ? err.message : String(err)}`);
	}
	const result = validateDiagramJson(raw);
	if (!result.normalizedDoc) {
		printJson({
			ok: false,
			errors: result.errors
		}, process.stderr);
		process.exit(1);
	}
	const info = summarizeHierarchy(result.normalizedDoc);
	if (hasFlag(flags, "--json")) {
		printJson({
			ok: result.ok,
			...info,
			errors: result.errors,
			warnings: result.warnings
		});
		return;
	}
	console.log(`Title: ${info.title} (v${info.version})`);
	if (info.bounds) console.log(`Bounds: x=${info.bounds.minX}..${info.bounds.maxX}, y=${info.bounds.minY}..${info.bounds.maxY} (${info.bounds.width}x${info.bounds.height})`);
	console.log(`Groups (${info.groups.length}):`);
	for (const g of info.groups) console.log(`  - ${g.id} [${g.kind}] "${g.label}" (${g.box.x},${g.box.y} ${g.box.width}x${g.box.height})${g.parentId ? ` in ${g.parentId}` : ""}`);
	console.log(`Nodes (${info.nodes.length}):`);
	for (const n of info.nodes) console.log(`  - ${n.id} [${n.type}] "${n.label}" (${n.box.x},${n.box.y} ${n.box.width}x${n.box.height})${n.parentId ? ` in ${n.parentId}` : ""}`);
	console.log(`Texts (${info.texts.length}):`);
	for (const t of info.texts) console.log(`  - ${t.id} [${t.variant}] ${JSON.stringify(t.text)} (${t.box.x},${t.box.y})`);
	console.log(`Edges (${info.edges.length}):`);
	for (const e of info.edges) console.log(`  - ${e.id}: ${e.from} -> ${e.to} [${e.routing}, ${e.lineStyle}, ${e.arrowHead}] "${e.label}"`);
}
function printHelp() {
	console.log(`InfraSketch CLI — Validate, inspect, and render .infrasketch.json diagrams to hand-drawn SVG.

Usage:
  infrasketch <command> [options]

Commands:
  catalog [--provider all|generic|aws|gcp|azure|k8s] [--json]
      List available container kinds, 48 component IDs, themes, icons, and default sizes.

  templates [--id <template-id>] [-o <output.infrasketch.json>] [--json]
      List built-in starter templates or export one as a JSON document.

  validate <input.json|-> [--strict] [--fix] [-o <output.json>]
      Validate schema, catalog references, containment, and node/group overlaps.

  render <input.json|-> [-o <output.svg|->] [--bg white|transparent] [--padding 32] [--strict] [--no-fonts] [--fix]
      Validate and render an InfraSketch JSON document into a standalone RoughJS SVG file.

  inspect <input.json|-> [--json]
      Summarize diagram hierarchy, bounds, nodes, containers, and edges.
`);
}
function main() {
	process.stdout.on("error", (err) => {
		if (err.code === "EPIPE") process.exit(0);
	});
	const args = process.argv.slice(2);
	if (args.length === 0 || args[0] === "-h" || args[0] === "--help" || args[0] === "help") {
		printHelp();
		return;
	}
	const command = args[0];
	const { positional, flags } = parseCliArgs(args.slice(1));
	if (hasFlag(flags, "-h", "--help")) {
		printHelp();
		return;
	}
	switch (command) {
		case "catalog":
			handleCatalog(flags);
			break;
		case "templates":
			handleTemplates(flags);
			break;
		case "validate":
			handleValidate(positional, flags);
			break;
		case "render":
			handleRender(positional, flags);
			break;
		case "inspect":
			handleInspect(positional, flags);
			break;
		default: fail(`Unknown command "${command}". Run with --help to see available commands.`);
	}
}
main();
export {};
