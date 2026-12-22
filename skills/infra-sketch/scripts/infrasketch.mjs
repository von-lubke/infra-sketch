#!/usr/bin/env node
import { createRequire } from "node:module";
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
var __require = /* #__PURE__ */ (() => createRequire(import.meta.url))();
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
const DARK_COLOR_THEMES = {
	slate: {
		id: "slate",
		label: "Abu Netral",
		fill: "#283244",
		stroke: "#cbd5e1",
		iconBg: "#475569",
		iconColor: "#ffffff",
		groupFill: "rgba(148, 163, 184, 0.18)",
		groupStroke: "#cbd5e1"
	},
	indigo: {
		id: "indigo",
		label: "Indigo",
		fill: "#232b4f",
		stroke: "#818cf8",
		iconBg: "#4f46e5",
		iconColor: "#ffffff",
		groupFill: "rgba(99, 102, 241, 0.22)",
		groupStroke: "#818cf8"
	},
	sky: {
		id: "sky",
		label: "Biru Cloud",
		fill: "#1b314a",
		stroke: "#38bdf8",
		iconBg: "#0284c7",
		iconColor: "#ffffff",
		groupFill: "rgba(14, 165, 233, 0.23)",
		groupStroke: "#38bdf8"
	},
	emerald: {
		id: "emerald",
		label: "Hijau Data",
		fill: "#183630",
		stroke: "#34d399",
		iconBg: "#059669",
		iconColor: "#ffffff",
		groupFill: "rgba(16, 185, 129, 0.20)",
		groupStroke: "#34d399"
	},
	amber: {
		id: "amber",
		label: "Kuning Amber",
		fill: "#382c18",
		stroke: "#fbbf24",
		iconBg: "#d97706",
		iconColor: "#ffffff",
		groupFill: "rgba(245, 158, 11, 0.20)",
		groupStroke: "#fbbf24"
	},
	violet: {
		id: "violet",
		label: "Ungu Network",
		fill: "#2b244d",
		stroke: "#a78bfa",
		iconBg: "#7c3aed",
		iconColor: "#ffffff",
		groupFill: "rgba(139, 92, 246, 0.21)",
		groupStroke: "#a78bfa"
	},
	rose: {
		id: "rose",
		label: "Merah Security",
		fill: "#3b202e",
		stroke: "#fb7185",
		iconBg: "#e11d48",
		iconColor: "#ffffff",
		groupFill: "rgba(244, 63, 94, 0.21)",
		groupStroke: "#fb7185"
	}
};
const COLOR_THEME_LIST = Object.values(COLOR_THEMES);
function getColorTheme(id, mode = "light") {
	const palette = mode === "dark" ? DARK_COLOR_THEMES : COLOR_THEMES;
	return palette[id] ?? palette.slate;
}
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
	],
	namespace: [
		"M4 7V5a1 1 0 0 1 1-1h2",
		"M17 4h2a1 1 0 0 1 1 1v2",
		"M20 17v2a1 1 0 0 1-1 1h-2",
		"M7 20H5a1 1 0 0 1-1-1v-2",
		"M8 9h8v6H8z"
	],
	podbox: [
		"M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5Z",
		"M7.5 8.5h4v7h-4z",
		"M13 8.5h3.5v7H13z"
	],
	deployment: [
		"M4 8a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z",
		"M8 4h9a3 3 0 0 1 3 3v9",
		"M8 12.5h5",
		"M10.5 10v5"
	],
	autoscale: [
		"M15 4h5v5",
		"M20 4l-6 6",
		"M9 20H4v-5",
		"M4 20l6-6",
		"M9 4H4v5",
		"M15 20h5v-5"
	],
	ai: [
		"M12 3l1.8 4.8L19 9.5l-5.2 1.7L12 16l-1.8-4.8L5 9.5l5.2-1.7L12 3Z",
		"M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z",
		"M5 16l.7 1.3L7 18l-1.3.7L5 20l-.7-1.3L3 18l1.3-.7L5 16Z"
	],
	vector: [
		"M5 5h4v4H5z",
		"M15 4h4v4h-4z",
		"M14 15h5v5h-5z",
		"M4 15h4v4H4z",
		"M9 7l6-1",
		"M7 9l-1 6",
		"M17 8l-1 7",
		"M8 17h6"
	],
	observability: ["M3 12h4l3-7 4 14 3-7h4"],
	dashboard: [
		"M4 5a1 1 0 0 1 1-1h6v7H4V5Z",
		"M14 4h5a1 1 0 0 1 1 1v4h-6V4Z",
		"M14 12h6v7a1 1 0 0 1-1 1h-5v-8Z",
		"M4 14h7v6H5a1 1 0 0 1-1-1v-5Z"
	],
	pipeline: [
		"M6 6a2 2 0 1 0 0 .01",
		"M18 6a2 2 0 1 0 0 .01",
		"M18 18a2 2 0 1 0 0 .01",
		"M8 6h8",
		"M18 8v8",
		"M6 8v6a4 4 0 0 0 4 4h6"
	],
	registry: [
		"M12 3l8 4-8 4-8-4 8-4Z",
		"M4 11l8 4 8-4",
		"M4 15l8 4 8-4",
		"M12 11v8"
	],
	vault: [
		"M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5Z",
		"M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
		"M12 12h4"
	],
	edge: ["M6.5 18H18a4 4 0 0 0 .7-7.9A5.5 5.5 0 0 0 8 8.3 4.5 4.5 0 0 0 6.5 18Z", "M13 11l-2.5 4h2.5l-1 3 3-4.5h-2.5l.5-2.5Z"]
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
	volume: "Volume",
	namespace: "Namespace",
	podbox: "Pod Box",
	deployment: "Deployment",
	autoscale: "Autoscale",
	ai: "AI / LLM",
	vector: "Vector DB",
	observability: "Observability",
	dashboard: "Dashboard",
	pipeline: "CI/CD",
	registry: "Registry",
	vault: "Secrets Vault",
	edge: "Edge / Tunnel"
};
const GROUP_STYLE_MAP = {
	vpc: {
		kind: "vpc",
		label: "VPC Network",
		dashed: true,
		strokeDash: [8, 6],
		iconKey: "cdn"
	},
	"subnet-public": {
		kind: "subnet-public",
		label: "Public Subnet",
		dashed: true,
		strokeDash: [8, 6],
		iconKey: "loadbalancer"
	},
	"subnet-private": {
		kind: "subnet-private",
		label: "Private Subnet",
		dashed: true,
		strokeDash: [8, 6],
		iconKey: "firewall"
	},
	az: {
		kind: "az",
		label: "Availability Zone",
		dashed: true,
		strokeDash: [10, 6],
		iconKey: "server"
	},
	cluster: {
		kind: "cluster",
		label: "K8s Cluster",
		dashed: false,
		iconKey: "k8s"
	},
	"k8s-namespace": {
		kind: "k8s-namespace",
		label: "K8s Namespace",
		dashed: true,
		strokeDash: [6, 5],
		iconKey: "namespace"
	},
	"k8s-node": {
		kind: "k8s-node",
		label: "Worker Node",
		dashed: false,
		iconKey: "compute"
	},
	"k8s-pod-box": {
		kind: "k8s-pod-box",
		label: "K8s Pod Box",
		dashed: false,
		iconKey: "podbox"
	}
};
const CATALOG_GROUPS = [
	{
		kind: "vpc",
		label: "VPC Network",
		defaultMeta: "10.0.0.0/16",
		colorTheme: "indigo",
		defaultWidth: 520,
		defaultHeight: 340,
		iconKey: "cdn"
	},
	{
		kind: "subnet-public",
		label: "Public Subnet",
		defaultMeta: "10.0.1.0/24",
		colorTheme: "sky",
		defaultWidth: 320,
		defaultHeight: 220,
		iconKey: "loadbalancer"
	},
	{
		kind: "subnet-private",
		label: "Private Subnet",
		defaultMeta: "10.0.2.0/24",
		colorTheme: "emerald",
		defaultWidth: 320,
		defaultHeight: 220,
		iconKey: "firewall"
	},
	{
		kind: "az",
		label: "Availability Zone",
		defaultMeta: "ap-southeast-1a",
		colorTheme: "slate",
		defaultWidth: 420,
		defaultHeight: 280,
		iconKey: "server"
	},
	{
		kind: "cluster",
		label: "K8s Cluster",
		defaultMeta: "us-east-1",
		colorTheme: "violet",
		defaultWidth: 460,
		defaultHeight: 300,
		provider: "k8s",
		iconKey: "k8s"
	},
	{
		kind: "k8s-namespace",
		label: "K8s Namespace",
		defaultMeta: "production",
		colorTheme: "indigo",
		defaultWidth: 440,
		defaultHeight: 290,
		provider: "k8s",
		iconKey: "namespace"
	},
	{
		kind: "k8s-node",
		label: "Worker Node",
		defaultMeta: "4 vCPU · 16GB",
		colorTheme: "amber",
		defaultWidth: 380,
		defaultHeight: 260,
		provider: "k8s",
		iconKey: "compute"
	},
	{
		kind: "k8s-pod-box",
		label: "K8s Pod Box",
		defaultMeta: "App + Sidecar",
		colorTheme: "sky",
		defaultWidth: 260,
		defaultHeight: 220,
		provider: "k8s",
		iconKey: "podbox"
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
		id: "reverse-proxy",
		label: "Reverse Proxy",
		defaultSublabel: "Nginx / Envoy",
		provider: "generic",
		category: "network",
		colorTheme: "emerald",
		iconKey: "apigw"
	},
	{
		id: "nosql-db",
		label: "NoSQL / Document",
		defaultSublabel: "MongoDB / ES",
		provider: "generic",
		category: "data",
		colorTheme: "emerald",
		iconKey: "nosql"
	},
	{
		id: "llm-gateway",
		label: "LLM / AI Gateway",
		defaultSublabel: "OpenAI / Gemini",
		provider: "generic",
		category: "ai",
		colorTheme: "violet",
		iconKey: "ai"
	},
	{
		id: "vector-db",
		label: "Vector DB",
		defaultSublabel: "pgvector / Qdrant",
		provider: "generic",
		category: "ai",
		colorTheme: "emerald",
		iconKey: "vector"
	},
	{
		id: "gpu-worker",
		label: "ML / GPU Worker",
		defaultSublabel: "vLLM / PyTorch",
		provider: "generic",
		category: "ai",
		colorTheme: "indigo",
		iconKey: "compute"
	},
	{
		id: "prometheus",
		label: "Prometheus",
		defaultSublabel: "Metrics & Alert",
		provider: "generic",
		category: "observability",
		colorTheme: "amber",
		iconKey: "observability"
	},
	{
		id: "grafana",
		label: "Grafana",
		defaultSublabel: "Dashboards & Logs",
		provider: "generic",
		category: "observability",
		colorTheme: "amber",
		iconKey: "dashboard"
	},
	{
		id: "otel-collector",
		label: "OpenTelemetry",
		defaultSublabel: "Traces / Metrics",
		provider: "generic",
		category: "observability",
		colorTheme: "sky",
		iconKey: "observability"
	},
	{
		id: "cicd-pipeline",
		label: "CI/CD Pipeline",
		defaultSublabel: "GitHub Actions",
		provider: "generic",
		category: "devops",
		colorTheme: "indigo",
		iconKey: "pipeline"
	},
	{
		id: "container-registry",
		label: "Container Reg",
		defaultSublabel: "GHCR / Docker",
		provider: "generic",
		category: "devops",
		colorTheme: "sky",
		iconKey: "registry"
	},
	{
		id: "secrets-vault",
		label: "Secrets Vault",
		defaultSublabel: "HashiCorp Vault",
		provider: "generic",
		category: "security",
		colorTheme: "rose",
		iconKey: "vault"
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
		id: "k8s-deployment",
		label: "K8s Deployment",
		defaultSublabel: "Rolling Update",
		provider: "k8s",
		category: "compute",
		colorTheme: "indigo",
		iconKey: "deployment",
		defaultStackCount: 3
	},
	{
		id: "k8s-pod",
		label: "K8s Pod",
		defaultSublabel: "Replica x3",
		provider: "k8s",
		category: "compute",
		colorTheme: "sky",
		iconKey: "container",
		defaultStackCount: 3
	},
	{
		id: "k8s-container",
		label: "Container",
		defaultSublabel: "App / Sidecar",
		provider: "k8s",
		category: "compute",
		colorTheme: "sky",
		iconKey: "container"
	},
	{
		id: "k8s-config",
		label: "ConfigMap",
		defaultSublabel: "Env & Config",
		provider: "k8s",
		category: "security",
		colorTheme: "slate",
		iconKey: "config"
	},
	{
		id: "k8s-secret",
		label: "K8s Secret",
		defaultSublabel: "TLS & Credentials",
		provider: "k8s",
		category: "security",
		colorTheme: "rose",
		iconKey: "auth"
	},
	{
		id: "k8s-hpa",
		label: "HPA Autoscale",
		defaultSublabel: "CPU 70% · 2-10",
		provider: "k8s",
		category: "compute",
		colorTheme: "violet",
		iconKey: "autoscale"
	},
	{
		id: "k8s-pvc",
		label: "Persistent Vol",
		defaultSublabel: "SSD 100GB",
		provider: "k8s",
		category: "storage",
		colorTheme: "emerald",
		iconKey: "volume"
	},
	{
		id: "cf-workers",
		label: "CF Workers",
		defaultSublabel: "Edge Serverless",
		provider: "cloudflare",
		category: "compute",
		colorTheme: "amber",
		iconKey: "edge"
	},
	{
		id: "cf-r2",
		label: "Cloudflare R2",
		defaultSublabel: "Zero-Egress Obj",
		provider: "cloudflare",
		category: "storage",
		colorTheme: "amber",
		iconKey: "storage"
	},
	{
		id: "cf-d1",
		label: "Cloudflare D1",
		defaultSublabel: "Edge SQLite",
		provider: "cloudflare",
		category: "data",
		colorTheme: "amber",
		iconKey: "database"
	},
	{
		id: "cf-kv",
		label: "Workers KV",
		defaultSublabel: "Global Edge KV",
		provider: "cloudflare",
		category: "data",
		colorTheme: "amber",
		iconKey: "cache"
	},
	{
		id: "cf-tunnel",
		label: "CF Tunnel / WAF",
		defaultSublabel: "Zero Trust Edge",
		provider: "cloudflare",
		category: "security",
		colorTheme: "rose",
		iconKey: "firewall"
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
					height: 480,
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
					height: 400,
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
					height: 400,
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
					y: 274,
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
					y: 164,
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
					y: 274,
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
					y: 394,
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
					y: 164,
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
		description: "Cluster, Namespace, Pod Bertumpuk (App + Sidecar), Ingress & Managed DB",
		build: () => ({
			version: 2,
			title: "Kubernetes Microservices",
			updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
			groups: [
				{
					id: "grp-k8s",
					kind: "cluster",
					label: "GKE Production Cluster",
					meta: "Kubernetes 1.30 · asia-southeast2",
					x: 520,
					y: 50,
					width: 700,
					height: 516,
					colorTheme: "violet",
					seed: 4001
				},
				{
					id: "grp-k8s-ns",
					kind: "k8s-namespace",
					label: "Namespace: commerce",
					meta: "prod",
					x: 540,
					y: 108,
					width: 660,
					height: 436,
					colorTheme: "indigo",
					seed: 4002,
					parentId: "grp-k8s"
				},
				{
					id: "grp-order-pod",
					kind: "k8s-pod-box",
					label: "Order Pod",
					meta: "Deployment",
					x: 796,
					y: 260,
					width: 380,
					height: 160,
					colorTheme: "sky",
					seed: 4003,
					stackCount: 4,
					layout: "hstack",
					parentId: "grp-k8s-ns"
				}
			],
			nodes: [
				{
					id: "ms-client",
					type: "client",
					provider: "generic",
					label: "Client Apps",
					sublabel: "Web / iOS / Android",
					iconKey: "client",
					x: 20,
					y: 280,
					width: 192,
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
					x: 284,
					y: 280,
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
					x: 565,
					y: 280,
					width: 184,
					height: 76,
					colorTheme: "violet",
					seed: 4103,
					parentId: "grp-k8s-ns"
				},
				{
					id: "ms-auth",
					type: "k8s-deployment",
					provider: "k8s",
					label: "Auth Service",
					sublabel: "JWT · Go API",
					iconKey: "deployment",
					x: 800,
					y: 158,
					width: 184,
					height: 76,
					colorTheme: "indigo",
					seed: 4104,
					stackCount: 3,
					parentId: "grp-k8s-ns"
				},
				{
					id: "ms-order",
					type: "k8s-container",
					provider: "k8s",
					label: "order-api",
					sublabel: "gRPC :8080",
					iconKey: "container",
					x: 820,
					y: 312,
					width: 148,
					height: 68,
					colorTheme: "sky",
					seed: 4105,
					parentId: "grp-order-pod"
				},
				{
					id: "ms-sidecar",
					type: "k8s-container",
					provider: "k8s",
					label: "envoy-proxy",
					sublabel: "mTLS Sidecar",
					iconKey: "firewall",
					x: 988,
					y: 312,
					width: 156,
					height: 68,
					colorTheme: "violet",
					seed: 4109,
					parentId: "grp-order-pod"
				},
				{
					id: "ms-payment",
					type: "k8s-pod",
					provider: "k8s",
					label: "Payment Worker",
					sublabel: "Async Consumer",
					iconKey: "container",
					x: 800,
					y: 444,
					width: 184,
					height: 76,
					colorTheme: "indigo",
					seed: 4106,
					stackCount: 2,
					parentId: "grp-k8s-ns"
				},
				{
					id: "ms-pubsub",
					type: "gcp-pubsub",
					provider: "gcp",
					label: "Cloud Pub/Sub",
					sublabel: "order.events",
					iconKey: "queue",
					x: 1316,
					y: 344,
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
					x: 1316,
					y: 184,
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
					targetId: "grp-order-pod",
					targetKind: "group",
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
					sourceId: "grp-order-pod",
					sourceKind: "group",
					sourceAnchor: "right",
					targetId: "ms-sql",
					targetAnchor: "left",
					label: "SQL Pool",
					lineStyle: "solid",
					routing: "curved",
					arrowHead: "both",
					colorTheme: "emerald",
					seed: 4205,
					animated: true
				},
				{
					id: "ms-e6",
					sourceId: "grp-order-pod",
					sourceKind: "group",
					sourceAnchor: "right",
					targetId: "ms-pubsub",
					targetAnchor: "left",
					label: "Publish",
					lineStyle: "dashed",
					routing: "curved",
					arrowHead: "end",
					colorTheme: "amber",
					seed: 4206,
					animated: true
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
				y: 128,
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
	}
];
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
const GROUP_HEADER_LAYOUT = {
	x: 10,
	y: 8,
	height: 24,
	paddingX: 8,
	iconSize: 13,
	iconGap: 6
};
function normalizeStackCount(count) {
	if (typeof count !== "number" || !Number.isFinite(count) || count <= 1) return 1;
	return Math.min(99, Math.max(1, Math.round(count)));
}
/**
* Wraps multi-line sticky-note / free-text strings consistently across Canvas SVG,
* standalone SVG export, and PNG canvas export using a conservative char-width budget.
*/
function wrapSketchTextLines(text, maxWidth, fontSize = 13) {
	const avgCharWidth = fontSize * .56;
	const maxChars = Math.max(6, Math.floor(maxWidth / avgCharWidth));
	const result = [];
	for (const rawLine of text.split("\n")) {
		if (rawLine.length <= maxChars) {
			result.push(rawLine);
			continue;
		}
		const words = rawLine.split(/\s+/);
		let current = "";
		for (const word of words) {
			if (!word) continue;
			if (!current) {
				if (word.length <= maxChars) current = word;
				else for (let i = 0; i < word.length; i += maxChars) result.push(word.slice(i, i + maxChars));
			} else if (current.length + 1 + word.length <= maxChars) current = `${current} ${word}`;
			else {
				result.push(current);
				if (word.length <= maxChars) current = word;
				else {
					for (let i = 0; i < word.length; i += maxChars) {
						const chunk = word.slice(i, i + maxChars);
						if (chunk.length === maxChars || i + maxChars < word.length) result.push(chunk);
						else current = chunk;
					}
					if (word.length % maxChars === 0) current = "";
				}
			}
		}
		if (current) result.push(current);
	}
	return result.length > 0 ? result : [""];
}
/**
* Returns back-to-front offsets for stacked cards (down-right so top headers stay unobstructed).
*/
function getStackLayerOffsets(stackCount) {
	const count = normalizeStackCount(stackCount);
	if (count <= 1) return [];
	if (count === 2) return [{
		dx: 5,
		dy: 5
	}];
	return [{
		dx: 10,
		dy: 10
	}, {
		dx: 5,
		dy: 5
	}];
}
function getStackBadgeLayout(boxWidth, stackCount) {
	const count = normalizeStackCount(stackCount);
	if (count <= 1) return null;
	const label = `×${count}`;
	const width = Math.max(26, label.length * 7.2 + 12);
	return {
		count,
		label,
		x: Math.max(6, boxWidth - width - 8),
		y: -10,
		width,
		height: 20
	};
}
function getGroupHeaderLayout(groupWidth, label, meta, stackCount, reserveRightExtra = 0) {
	const x = GROUP_HEADER_LAYOUT.x;
	const y = GROUP_HEADER_LAYOUT.y;
	const height = GROUP_HEADER_LAYOUT.height;
	const badge = getStackBadgeLayout(groupWidth, stackCount);
	const rightReserve = (badge ? badge.width + 18 : 14) + reserveRightExtra;
	const maxWidth = Math.max(80, groupWidth - x - rightReserve);
	const labelEst = Math.max(24, label.length * 8.2);
	const metaEst = meta.trim() ? 16 + meta.trim().length * 6.9 : 0;
	const rawWidth = GROUP_HEADER_LAYOUT.paddingX * 2 + GROUP_HEADER_LAYOUT.iconSize + GROUP_HEADER_LAYOUT.iconGap + labelEst + metaEst + 10;
	const width = Math.min(maxWidth, Math.max(76, rawWidth));
	const textX = x + GROUP_HEADER_LAYOUT.paddingX + GROUP_HEADER_LAYOUT.iconSize + GROUP_HEADER_LAYOUT.iconGap;
	const clipWidth = Math.max(24, x + width - textX - 6);
	return {
		x,
		y,
		width,
		height,
		iconSize: GROUP_HEADER_LAYOUT.iconSize,
		textX,
		clipWidth
	};
}
function buildGroupStackRimPath(width, height, dx, dy, prevDx = 0, prevDy = 0, r = 14) {
	const cr = Math.min(r, width / 2, height / 2);
	const topCornerY = dy + Math.min(cr, dy - prevDy + 6);
	const leftCornerX = dx + Math.min(cr, dx - prevDx + 6);
	return [
		`M ${width + prevDx - 1} ${dy}`,
		`Q ${width + dx} ${dy} ${width + dx} ${topCornerY}`,
		`L ${width + dx} ${height + dy - cr}`,
		`Q ${width + dx} ${height + dy} ${width + dx - cr} ${height + dy}`,
		`L ${leftCornerX} ${height + dy}`,
		`Q ${dx} ${height + dy} ${dx} ${height + prevDy - 1}`
	].join(" ");
}
function generateNodeSketchPaths(width, height, fill, stroke, seed, stackCount) {
	const offsets = getStackLayerOffsets(stackCount);
	const allPaths = [];
	offsets.forEach((offset, idx) => {
		const backD = buildRoundedRectPath(offset.dx, offset.dy, width, height, 12);
		const backOptions = {
			seed: seed + (idx + 1) * 101,
			roughness: 1,
			bowing: .85,
			stroke,
			strokeWidth: 1.5,
			fill,
			fillStyle: "solid",
			disableMultiStroke: false
		};
		allPaths.push(...drawableToPaths(generator.path(backD, backOptions)));
	});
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
	const drawable = generator.path(pathD, options);
	allPaths.push(...drawableToPaths(drawable));
	return allPaths;
}
function generateGroupSketchPaths(width, height, fill, stroke, seed, dashed, stackCount, strokeDash) {
	const dash = dashed ? strokeDash ?? [8, 6] : void 0;
	const offsets = getStackLayerOffsets(stackCount);
	const allPaths = [];
	offsets.forEach((offset, idx) => {
		const nextCloser = offsets[idx + 1] ?? {
			dx: 0,
			dy: 0
		};
		const rimD = buildGroupStackRimPath(width, height, offset.dx, offset.dy, nextCloser.dx, nextCloser.dy, 14);
		const rimOptions = {
			seed: seed + (idx + 1) * 131,
			roughness: 1.05,
			bowing: .8,
			stroke,
			strokeWidth: 1.45,
			strokeLineDash: dash
		};
		allPaths.push(...drawableToPaths(generator.path(rimD, rimOptions), dash));
	});
	const pathD = buildRoundedRectPath(0, 0, width, height, 14);
	const options = {
		seed,
		roughness: 1.15,
		bowing: .85,
		stroke,
		strokeWidth: 1.65,
		fill,
		fillStyle: "solid",
		strokeLineDash: dash
	};
	const drawable = generator.path(pathD, options);
	allPaths.push(...drawableToPaths(drawable, dash));
	return allPaths;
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
function pickBestAnchorPair(source, target) {
	const scx = source.x + source.width / 2;
	const scy = source.y + source.height / 2;
	const tcx = target.x + target.width / 2;
	const tcy = target.y + target.height / 2;
	const dx = tcx - scx;
	const dy = tcy - scy;
	if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? {
		sourceAnchor: "right",
		targetAnchor: "left"
	} : {
		sourceAnchor: "left",
		targetAnchor: "right"
	};
	return dy >= 0 ? {
		sourceAnchor: "bottom",
		targetAnchor: "top"
	} : {
		sourceAnchor: "top",
		targetAnchor: "bottom"
	};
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
function getCollapsedGroupBox(group) {
	const width = Math.max(220, Math.min(group.width, 290));
	const height = Math.min(group.height, 68);
	return {
		id: group.id,
		x: group.x,
		y: group.y,
		width,
		height
	};
}
function getEffectiveGroupBox(group) {
	if (group.collapsed) return getCollapsedGroupBox(group);
	return {
		id: group.id,
		x: group.x,
		y: group.y,
		width: group.width,
		height: group.height
	};
}
function computeDiagramBounds(doc, selection) {
	const selectedIds = selection && selection.length > 0 ? new Set(selection.map((s) => `${s.kind}:${s.id}`)) : null;
	const groupById = new Map(doc.groups.map((g) => [g.id, g]));
	const findOutermostCollapsed = (startGroupId) => {
		let curId = startGroupId;
		const seen = /* @__PURE__ */ new Set();
		let outermost = null;
		while (curId && !seen.has(curId)) {
			seen.add(curId);
			const grp = groupById.get(curId);
			if (!grp) break;
			if (grp.collapsed) outermost = grp;
			curId = grp.parentId;
		}
		return outermost;
	};
	const groups = (selectedIds ? doc.groups.filter((g) => selectedIds.has(`group:${g.id}`)) : doc.groups).filter((g) => !findOutermostCollapsed(g.parentId));
	const nodes = (selectedIds ? doc.nodes.filter((n) => selectedIds.has(`node:${n.id}`)) : doc.nodes).filter((n) => !findOutermostCollapsed(n.parentId));
	const texts = (selectedIds ? doc.texts.filter((t) => selectedIds.has(`text:${t.id}`)) : doc.texts).filter((t) => !findOutermostCollapsed(t.parentId));
	const edges = selectedIds ? doc.edges.filter((e) => selectedIds.has(`edge:${e.id}`) || selectedIds.has(`${e.sourceKind ?? "node"}:${e.sourceId}`) && selectedIds.has(`${e.targetKind ?? "node"}:${e.targetId}`)) : doc.edges;
	if (nodes.length === 0 && groups.length === 0 && texts.length === 0 && edges.length === 0) return null;
	let minX = 1e400;
	let minY = 1e400;
	let maxX = -1e400;
	let maxY = -1e400;
	for (const g of groups) {
		const box = getEffectiveGroupBox(g);
		const offsets = getStackLayerOffsets(g.stackCount);
		const maxDx = offsets.length > 0 ? Math.max(...offsets.map((o) => o.dx)) : 0;
		const maxDy = offsets.length > 0 ? Math.max(...offsets.map((o) => o.dy)) : 0;
		const topBadgePad = offsets.length > 0 ? 12 : 0;
		minX = Math.min(minX, box.x);
		minY = Math.min(minY, box.y - topBadgePad);
		maxX = Math.max(maxX, box.x + box.width + maxDx);
		maxY = Math.max(maxY, box.y + box.height + maxDy);
	}
	for (const n of nodes) {
		const offsets = getStackLayerOffsets(n.stackCount);
		const maxDx = offsets.length > 0 ? Math.max(...offsets.map((o) => o.dx)) : 0;
		const maxDy = offsets.length > 0 ? Math.max(...offsets.map((o) => o.dy)) : 0;
		const topBadgePad = offsets.length > 0 ? 12 : 0;
		minX = Math.min(minX, n.x);
		minY = Math.min(minY, n.y - topBadgePad);
		maxX = Math.max(maxX, n.x + n.width + maxDx);
		maxY = Math.max(maxY, n.y + n.height + maxDy);
	}
	for (const t of texts) {
		minX = Math.min(minX, t.x);
		minY = Math.min(minY, t.y);
		maxX = Math.max(maxX, t.x + t.width);
		maxY = Math.max(maxY, t.y + t.height);
	}
	const resolveEffectiveForEdge = (id, kind = "node") => {
		const raw = resolveEdgeEndpoint(doc, id, kind);
		if (!raw) return null;
		if (kind === "group" || !doc.nodes.some((n) => n.id === id) && groupById.has(id)) {
			const grp = groupById.get(id);
			const effectiveGrp = findOutermostCollapsed(grp.parentId) ?? grp;
			return {
				key: `group:${effectiveGrp.id}`,
				box: getEffectiveGroupBox(effectiveGrp)
			};
		}
		const node = doc.nodes.find((n) => n.id === id);
		const collapsedAnc = node ? findOutermostCollapsed(node.parentId) : null;
		if (collapsedAnc) return {
			key: `group:${collapsedAnc.id}`,
			box: getEffectiveGroupBox(collapsedAnc)
		};
		return {
			key: `node:${id}`,
			box: raw
		};
	};
	for (const e of edges) {
		const src = resolveEffectiveForEdge(e.sourceId, e.sourceKind);
		const tgt = resolveEffectiveForEdge(e.targetId, e.targetKind);
		if (!src || !tgt || src.key === tgt.key) continue;
		const geom = computeEdgeGeometry(e, src.box, tgt.box);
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
function getGroupDescendantIds(doc, rootGroupIds) {
	const groupIds = new Set(rootGroupIds);
	let changed = true;
	while (changed) {
		changed = false;
		for (const g of doc.groups) if (g.parentId && groupIds.has(g.parentId) && !groupIds.has(g.id)) {
			groupIds.add(g.id);
			changed = true;
		}
	}
	const nodeIds = /* @__PURE__ */ new Set();
	for (const n of doc.nodes) if (n.parentId && groupIds.has(n.parentId)) nodeIds.add(n.id);
	const textIds = /* @__PURE__ */ new Set();
	for (const t of doc.texts) if (t.parentId && groupIds.has(t.parentId)) textIds.add(t.id);
	return {
		groupIds,
		nodeIds,
		textIds
	};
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
// src/utils/groupLayout.ts
const VALID_GROUP_LAYOUTS = /* @__PURE__ */ new Set([
	"free",
	"vstack",
	"hstack",
	"grid"
]);
function computeGroupSummary(doc, groupId) {
	const desc = getGroupDescendantIds(doc, [groupId]);
	desc.groupIds.delete(groupId);
	const nodeCount = desc.nodeIds.size;
	const groupCount = desc.groupIds.size;
	const textCount = desc.textIds.size;
	const totalCount = nodeCount + groupCount + textCount;
	if (totalCount === 0) return {
		nodeCount: 0,
		groupCount: 0,
		textCount: 0,
		totalCount: 0,
		label: "Container kosong"
	};
	const parts = [];
	if (nodeCount > 0) parts.push(`${nodeCount} komponen`);
	if (groupCount > 0) parts.push(`${groupCount} grup`);
	if (textCount > 0) parts.push(`${textCount} catatan`);
	return {
		nodeCount,
		groupCount,
		textCount,
		totalCount,
		label: parts.join(" · ")
	};
}
/**
* Computes visibility, collapsed group dimensions, child summaries, and redirected edges
* without mutating the underlying expanded geometry of the diagram.
*/
function getVisibleDiagramState(doc, endpointDoc) {
	const groupById = new Map(doc.groups.map((g) => [g.id, g]));
	const nodeById = new Map(doc.nodes.map((n) => [n.id, n]));
	const collapsedGroupIds = new Set(doc.groups.filter((g) => g.collapsed).map((g) => g.id));
	const findOutermostCollapsedAncestor = (startGroupId) => {
		let curId = startGroupId;
		const seen = /* @__PURE__ */ new Set();
		let outermost = null;
		while (curId && !seen.has(curId)) {
			seen.add(curId);
			const grp = groupById.get(curId);
			if (!grp) break;
			if (grp.collapsed) outermost = grp;
			curId = grp.parentId;
		}
		return outermost;
	};
	const hiddenGroupIds = /* @__PURE__ */ new Set();
	for (const g of doc.groups) if (findOutermostCollapsedAncestor(g.parentId)) hiddenGroupIds.add(g.id);
	const hiddenNodeIds = /* @__PURE__ */ new Set();
	for (const n of doc.nodes) if (findOutermostCollapsedAncestor(n.parentId)) hiddenNodeIds.add(n.id);
	const hiddenTextIds = /* @__PURE__ */ new Set();
	for (const t of doc.texts) if (findOutermostCollapsedAncestor(t.parentId)) hiddenTextIds.add(t.id);
	const visibleGroups = doc.groups.filter((g) => !hiddenGroupIds.has(g.id));
	const visibleNodes = doc.nodes.filter((n) => !hiddenNodeIds.has(n.id));
	const visibleTexts = doc.texts.filter((t) => !hiddenTextIds.has(t.id));
	const effectiveGroupBoxes = /* @__PURE__ */ new Map();
	for (const g of doc.groups) effectiveGroupBoxes.set(g.id, getEffectiveGroupBox(g));
	const groupSummaries = /* @__PURE__ */ new Map();
	for (const g of doc.groups) groupSummaries.set(g.id, computeGroupSummary(doc, g.id));
	const fallbackGroupById = endpointDoc ? new Map(endpointDoc.groups.map((g) => [g.id, g])) : groupById;
	const fallbackNodeById = endpointDoc ? new Map(endpointDoc.nodes.map((n) => [n.id, n])) : nodeById;
	const resolveVisibleEndpoint = (id, kind = "node") => {
		if ((kind === "group" || !fallbackNodeById.has(id) && fallbackGroupById.has(id) ? "group" : "node") === "group") {
			const grp = fallbackGroupById.get(id);
			if (!grp) return null;
			const collapsedAncestor = findOutermostCollapsedAncestor(grp.parentId);
			if (collapsedAncestor) return {
				id: collapsedAncestor.id,
				kind: "group",
				box: effectiveGroupBoxes.get(collapsedAncestor.id) ?? getEffectiveGroupBox(collapsedAncestor),
				redirected: true
			};
			return {
				id: grp.id,
				kind: "group",
				box: effectiveGroupBoxes.get(grp.id) ?? getEffectiveGroupBox(grp),
				redirected: false
			};
		}
		const node = fallbackNodeById.get(id);
		if (!node) return null;
		const collapsedAncestor = findOutermostCollapsedAncestor(node.parentId);
		if (collapsedAncestor) return {
			id: collapsedAncestor.id,
			kind: "group",
			box: effectiveGroupBoxes.get(collapsedAncestor.id) ?? getEffectiveGroupBox(collapsedAncestor),
			redirected: true
		};
		return {
			id: node.id,
			kind: "node",
			box: node,
			redirected: false
		};
	};
	const visibleEdges = [];
	for (const edge of doc.edges) {
		const src = resolveVisibleEndpoint(edge.sourceId, edge.sourceKind);
		const tgt = resolveVisibleEndpoint(edge.targetId, edge.targetKind);
		if (!src || !tgt) continue;
		if (src.kind === tgt.kind && src.id === tgt.id) continue;
		visibleEdges.push({
			edge,
			sourceBox: src.box,
			targetBox: tgt.box,
			sourceId: src.id,
			sourceKind: src.kind,
			targetId: tgt.id,
			targetKind: tgt.kind,
			redirected: src.redirected || tgt.redirected
		});
	}
	return {
		collapsedGroupIds,
		hiddenGroupIds,
		hiddenNodeIds,
		hiddenTextIds,
		visibleGroups,
		visibleNodes,
		visibleTexts,
		effectiveGroupBoxes,
		groupSummaries,
		visibleEdges,
		resolveVisibleEndpoint
	};
}
function snapCeil(val, grid = 20) {
	return Math.ceil(val / grid) * grid;
}
/**
* Recursively arranges direct children of containers with `layout` set to `'vstack'`, `'hstack'`,
* or `'grid'` bottom-up, shifting nested descendants rigidly and resizing containers to fit.
*/
function applyGroupStackLayouts(doc, options = {}) {
	if (doc.groups.filter((g) => g.layout && g.layout !== "free" && !g.locked).length === 0) return doc;
	const grid = options.gridSize ?? 20;
	const groups = doc.groups.map((g) => ({ ...g }));
	const nodes = doc.nodes.map((n) => ({ ...n }));
	const texts = doc.texts.map((t) => ({ ...t }));
	const groupMap = new Map(groups.map((g) => [g.id, g]));
	const nodeMap = new Map(nodes.map((n) => [n.id, n]));
	const textMap = new Map(texts.map((t) => [t.id, t]));
	const depthOf = (g) => {
		let depth = 0;
		let cur = g;
		const seen = /* @__PURE__ */ new Set();
		while (cur?.parentId && !seen.has(cur.id)) {
			seen.add(cur.id);
			cur = groupMap.get(cur.parentId);
			if (cur) depth++;
		}
		return depth;
	};
	const orderedGroups = [...groups].sort((a, b) => depthOf(b) - depthOf(a));
	const shiftGroupSubtree = (rootGroupId, dx, dy) => {
		if (dx === 0 && dy === 0) return;
		const desc = getGroupDescendantIds({
			groups,
			nodes,
			texts
		}, [rootGroupId]);
		for (const gid of desc.groupIds) {
			const g = groupMap.get(gid);
			if (g) {
				g.x += dx;
				g.y += dy;
			}
		}
		for (const nid of desc.nodeIds) {
			const n = nodeMap.get(nid);
			if (n) {
				n.x += dx;
				n.y += dy;
			}
		}
		for (const tid of desc.textIds) {
			const t = textMap.get(tid);
			if (t) {
				t.x += dx;
				t.y += dy;
			}
		}
	};
	let anyChanged = false;
	for (const grp of orderedGroups) {
		const mode = grp.layout;
		if (!mode || mode === "free" || grp.locked) continue;
		if (options.onlyGroupIds && !options.onlyGroupIds.has(grp.id)) continue;
		const children = [
			...groups.filter((g) => g.parentId === grp.id).map((g) => ({
				kind: "group",
				id: g.id,
				x: g.x,
				y: g.y,
				width: g.width,
				height: g.height,
				stackExtra: normalizeStackCount(g.stackCount) > 1 ? 10 : 0
			})),
			...nodes.filter((n) => n.parentId === grp.id).map((n) => ({
				kind: "node",
				id: n.id,
				x: n.x,
				y: n.y,
				width: n.width,
				height: n.height,
				stackExtra: normalizeStackCount(n.stackCount) > 1 ? 10 : 0
			})),
			...texts.filter((t) => t.parentId === grp.id).map((t) => ({
				kind: "text",
				id: t.id,
				x: t.x,
				y: t.y,
				width: t.width,
				height: t.height,
				stackExtra: 0
			}))
		];
		if (children.length === 0) continue;
		if (mode === "vstack") children.sort((a, b) => a.y - b.y || a.x - b.x || a.id.localeCompare(b.id));
		else if (mode === "hstack") children.sort((a, b) => a.x - b.x || a.y - b.y || a.id.localeCompare(b.id));
		else children.sort((a, b) => Math.round(a.y / 60) - Math.round(b.y / 60) || a.x - b.x || a.id.localeCompare(b.id));
		const padTop = 52;
		const padSide = 28;
		const padBottom = 28;
		const gap = 20;
		const placements = /* @__PURE__ */ new Map();
		let maxRight = grp.x + padSide;
		let maxBottom = grp.y + padTop;
		if (mode === "vstack") {
			let curY = grp.y + padTop;
			const colX = grp.x + padSide;
			for (const ch of children) {
				placements.set(`${ch.kind}:${ch.id}`, {
					x: colX,
					y: curY
				});
				maxRight = Math.max(maxRight, colX + ch.width + ch.stackExtra);
				maxBottom = Math.max(maxBottom, curY + ch.height + ch.stackExtra);
				curY += ch.height + gap + ch.stackExtra;
			}
		} else if (mode === "hstack") {
			let curX = grp.x + padSide;
			const rowY = grp.y + padTop;
			for (const ch of children) {
				placements.set(`${ch.kind}:${ch.id}`, {
					x: curX,
					y: rowY
				});
				maxRight = Math.max(maxRight, curX + ch.width + ch.stackExtra);
				maxBottom = Math.max(maxBottom, rowY + ch.height + ch.stackExtra);
				curX += ch.width + gap + ch.stackExtra;
			}
		} else {
			const cols = Math.max(2, Math.ceil(Math.sqrt(children.length)));
			const colWidths = new Array(cols).fill(0);
			const rowCount = Math.ceil(children.length / cols);
			const rowHeights = new Array(rowCount).fill(0);
			children.forEach((ch, idx) => {
				const col = idx % cols;
				const row = Math.floor(idx / cols);
				colWidths[col] = Math.max(colWidths[col], ch.width + ch.stackExtra);
				rowHeights[row] = Math.max(rowHeights[row], ch.height + ch.stackExtra);
			});
			const colStarts = [];
			let cx = grp.x + padSide;
			for (let c = 0; c < cols; c++) {
				colStarts.push(cx);
				cx += colWidths[c] + gap;
			}
			const rowStarts = [];
			let cy = grp.y + padTop;
			for (let r = 0; r < rowCount; r++) {
				rowStarts.push(cy);
				cy += rowHeights[r] + gap;
			}
			children.forEach((ch, idx) => {
				const col = idx % cols;
				const row = Math.floor(idx / cols);
				const nx = colStarts[col];
				const ny = rowStarts[row];
				placements.set(`${ch.kind}:${ch.id}`, {
					x: nx,
					y: ny
				});
				maxRight = Math.max(maxRight, nx + ch.width + ch.stackExtra);
				maxBottom = Math.max(maxBottom, ny + ch.height + ch.stackExtra);
			});
		}
		for (const ch of children) {
			const next = placements.get(`${ch.kind}:${ch.id}`);
			if (!next) continue;
			const dx = Math.round(next.x - ch.x);
			const dy = Math.round(next.y - ch.y);
			if (dx === 0 && dy === 0) continue;
			anyChanged = true;
			if (ch.kind === "group") shiftGroupSubtree(ch.id, dx, dy);
			else if (ch.kind === "node") {
				const n = nodeMap.get(ch.id);
				if (n) {
					n.x += dx;
					n.y += dy;
				}
			} else {
				const t = textMap.get(ch.id);
				if (t) {
					t.x += dx;
					t.y += dy;
				}
			}
		}
		const nextW = Math.max(160, snapCeil(maxRight - grp.x + padSide, grid));
		const nextH = Math.max(120, snapCeil(maxBottom - grp.y + padBottom, grid));
		if (grp.width !== nextW || grp.height !== nextH) {
			grp.width = nextW;
			grp.height = nextH;
			anyChanged = true;
		}
	}
	if (!anyChanged) return doc;
	return {
		...doc,
		groups,
		nodes,
		texts
	};
}
// src/utils/diagramOps.ts
/**
* Ensures child groups always appear after their parent groups in render/hit order.
*/
function sortGroupsRespectingNesting(groups) {
	const byId = new Map(groups.map((g) => [g.id, g]));
	const depthOf = (g) => {
		let depth = 0;
		let cur = g;
		const seen = /* @__PURE__ */ new Set();
		while (cur?.parentId && !seen.has(cur.id)) {
			seen.add(cur.id);
			cur = byId.get(cur.parentId);
			if (cur) depth++;
		}
		return depth;
	};
	return [...groups].sort((a, b) => depthOf(a) - depthOf(b));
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
	"k8s",
	"cloudflare"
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
	"az",
	"cluster",
	"k8s-namespace",
	"k8s-node",
	"k8s-pod-box"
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
function unescapeXml(value) {
	return value.replace(/&#39;/g, "'").replace(/&quot;/g, "\"").replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&amp;/g, "&");
}
function encodeUtf8Base64(text) {
	if (typeof Buffer !== "undefined") return Buffer.from(text, "utf8").toString("base64");
	const bytes = new TextEncoder().encode(text);
	let binary = "";
	for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
	return btoa(binary);
}
function decodeUtf8Base64(b64) {
	if (typeof Buffer !== "undefined") return Buffer.from(b64, "base64").toString("utf8");
	const binary = atob(b64);
	const bytes = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
	return new TextDecoder("utf-8").decode(bytes);
}
function extractDiagramJsonFromSvg(svgText) {
	const match = svgText.match(/<metadata\b([^>]*)\bid=["']infrasketch-document["']([^>]*)>([\s\S]*?)<\/metadata>/i);
	if (!match) return null;
	const attrs = `${match[1]} ${match[2]}`;
	const rawBody = match[3].trim();
	if (!rawBody) return null;
	if (/data-encoding=["']utf8["']/i.test(attrs)) return unescapeXml(rawBody);
	try {
		return decodeUtf8Base64(rawBody);
	} catch {
		return null;
	}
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
		const stackCount = normalizeStackCount(typeof g.stackCount === "number" ? g.stackCount : void 0);
		const layout = VALID_GROUP_LAYOUTS.has(g.layout) && g.layout !== "free" ? g.layout : void 0;
		const collapsed = g.collapsed === true ? true : void 0;
		const rawPool = g.replicaPool;
		const replicaPool = rawPool && typeof rawPool === "object" && (rawPool.sourceKind === "node" || rawPool.sourceKind === "group") ? { sourceKind: rawPool.sourceKind } : void 0;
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
			...stackCount > 1 ? { stackCount } : {},
			...layout ? { layout } : {},
			...collapsed ? { collapsed } : {},
			...replicaPool ? { replicaPool } : {},
			parentId: typeof g.parentId === "string" ? g.parentId : void 0,
			locked: Boolean(g.locked)
		};
	});
	const validGroupIds = new Set(groups.map((g) => g.id));
	for (const g of groups) if (g.parentId) {
		const mapped = groupIdRemap.get(g.parentId) ?? g.parentId;
		g.parentId = mapped !== g.id && validGroupIds.has(mapped) ? mapped : void 0;
	}
	const sortedGroups = sortGroupsRespectingNesting(groups);
	const usedNodeIds = /* @__PURE__ */ new Set();
	const nodeIdRemap = /* @__PURE__ */ new Map();
	const nodes = obj.nodes.filter((n) => Boolean(n && typeof n === "object")).map((n, idx) => {
		const rawId = typeof n.id === "string" && n.id.trim() ? n.id.trim() : "";
		const id = makeUniqueId(n.id, "node-imp", idx, usedNodeIds);
		if (rawId && !nodeIdRemap.has(rawId)) nodeIdRemap.set(rawId, id);
		const rawParent = typeof n.parentId === "string" ? groupIdRemap.get(n.parentId) ?? n.parentId : void 0;
		const stackCount = normalizeStackCount(typeof n.stackCount === "number" ? n.stackCount : void 0);
		return {
			id,
			type: typeof n.type === "string" ? n.type : "server",
			provider: VALID_PROVIDERS.has(n.provider) ? n.provider : "generic",
			label: typeof n.label === "string" ? n.label : "Component",
			sublabel: typeof n.sublabel === "string" ? n.sublabel : "",
			iconKey: typeof n.iconKey === "string" && ICON_PATHS[n.iconKey] ? n.iconKey : "server",
			x: typeof n.x === "number" && Number.isFinite(n.x) ? n.x : 120 + idx * 40,
			y: typeof n.y === "number" && Number.isFinite(n.y) ? n.y : 120 + idx * 30,
			width: typeof n.width === "number" && Number.isFinite(n.width) && n.width >= 110 ? n.width : 184,
			height: typeof n.height === "number" && Number.isFinite(n.height) && n.height >= 60 ? n.height : 76,
			colorTheme: VALID_THEMES.has(n.colorTheme) ? n.colorTheme : "slate",
			seed: typeof n.seed === "number" && Number.isFinite(n.seed) ? n.seed : randomSeed(),
			...stackCount > 1 ? { stackCount } : {},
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
			seed: typeof e.seed === "number" && Number.isFinite(e.seed) ? e.seed : randomSeed(),
			...e.animated === true ? { animated: true } : {}
		};
	}).filter((e) => e !== null);
	let doc = {
		version: 2,
		title: typeof obj.title === "string" && obj.title.trim() ? obj.title.trim() : "Imported Architecture",
		updatedAt: typeof obj.updatedAt === "string" ? obj.updatedAt : (/* @__PURE__ */ new Date()).toISOString(),
		groups: sortedGroups,
		nodes,
		texts,
		edges
	};
	const incomingVersion = typeof obj.version === "number" ? obj.version : 1;
	const hasAnyParent = sortedGroups.some((g) => g.parentId) || nodes.some((n) => n.parentId);
	if (incomingVersion < 2 && !hasAnyParent && sortedGroups.length > 0) {
		doc = inferContainment(doc);
		doc = {
			...doc,
			groups: sortGroupsRespectingNesting(doc.groups)
		};
	}
	return {
		ok: true,
		doc
	};
}
function getExportElements(doc, selection, selectionOnly = false) {
	if (!selectionOnly || !selection || selection.length === 0) return doc;
	const selectedGroupIds = selection.filter((s) => s.kind === "group").map((s) => s.id);
	const descendants = getGroupDescendantIds(doc, selectedGroupIds);
	const groupIds = /* @__PURE__ */ new Set([...selectedGroupIds, ...descendants.groupIds]);
	const nodeIds = /* @__PURE__ */ new Set([...selection.filter((s) => s.kind === "node").map((s) => s.id), ...descendants.nodeIds]);
	const textIds = /* @__PURE__ */ new Set([...selection.filter((s) => s.kind === "text").map((s) => s.id), ...descendants.textIds]);
	const selectedEdgeIds = new Set(selection.filter((s) => s.kind === "edge").map((s) => s.id));
	if (groupIds.size === 0 && nodeIds.size === 0 && textIds.size === 0 && selectedEdgeIds.size > 0) for (const edge of doc.edges) {
		if (!selectedEdgeIds.has(edge.id)) continue;
		if ((edge.sourceKind ?? "node") === "group") groupIds.add(edge.sourceId);
		else nodeIds.add(edge.sourceId);
		if ((edge.targetKind ?? "node") === "group") groupIds.add(edge.targetId);
		else nodeIds.add(edge.targetId);
	}
	const hasEndpoint = (id, kind = "node") => kind === "group" ? groupIds.has(id) : nodeIds.has(id);
	const groups = doc.groups.filter((g) => groupIds.has(g.id)).map((g) => g.parentId && !groupIds.has(g.parentId) ? {
		...g,
		parentId: void 0
	} : g);
	const nodes = doc.nodes.filter((n) => nodeIds.has(n.id)).map((n) => n.parentId && !groupIds.has(n.parentId) ? {
		...n,
		parentId: void 0
	} : n);
	const texts = doc.texts.filter((t) => textIds.has(t.id)).map((t) => t.parentId && !groupIds.has(t.parentId) ? {
		...t,
		parentId: void 0
	} : t);
	const edges = doc.edges.filter((e) => hasEndpoint(e.sourceId, e.sourceKind) && hasEndpoint(e.targetId, e.targetKind));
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
	const exportTheme = options.theme === "dark" ? "dark" : "light";
	const isDark = exportTheme === "dark";
	const surfaceBg = isDark ? "#1e2636" : "#ffffff";
	const mutedText = isDark ? "#e2e8f0" : "#64748b";
	const padding = options.padding;
	const width = Math.ceil(bounds.width + padding * 2);
	const height = Math.ceil(bounds.height + padding * 2);
	const offsetX = -bounds.minX + padding;
	const offsetY = -bounds.minY + padding;
	const parts = [];
	parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`);
	if (options.embedDocument !== false) {
		const canonicalDoc = {
			version: 2,
			title: filteredDoc.title,
			updatedAt: filteredDoc.updatedAt,
			groups: filteredDoc.groups.map((g) => ({
				id: g.id,
				kind: g.kind,
				label: g.label,
				meta: g.meta,
				x: g.x,
				y: g.y,
				width: g.width,
				height: g.height,
				colorTheme: g.colorTheme,
				seed: g.seed,
				...g.stackCount && g.stackCount > 1 ? { stackCount: g.stackCount } : {},
				...g.layout && g.layout !== "free" ? { layout: g.layout } : {},
				...g.collapsed ? { collapsed: true } : {},
				...g.replicaPool ? { replicaPool: g.replicaPool } : {},
				parentId: g.parentId,
				locked: Boolean(g.locked)
			})),
			nodes: filteredDoc.nodes.map((n) => ({
				id: n.id,
				type: n.type,
				provider: n.provider,
				label: n.label,
				sublabel: n.sublabel,
				iconKey: n.iconKey,
				x: n.x,
				y: n.y,
				width: n.width,
				height: n.height,
				colorTheme: n.colorTheme,
				seed: n.seed,
				...n.stackCount && n.stackCount > 1 ? { stackCount: n.stackCount } : {},
				parentId: n.parentId,
				locked: Boolean(n.locked)
			})),
			texts: filteredDoc.texts.map((t) => ({
				id: t.id,
				text: t.text,
				variant: t.variant,
				x: t.x,
				y: t.y,
				width: t.width,
				height: t.height,
				colorTheme: t.colorTheme,
				seed: t.seed,
				parentId: t.parentId,
				locked: Boolean(t.locked)
			})),
			edges: filteredDoc.edges.map((e) => ({
				id: e.id,
				sourceId: e.sourceId,
				sourceKind: e.sourceKind ?? "node",
				sourceAnchor: e.sourceAnchor,
				targetId: e.targetId,
				targetKind: e.targetKind ?? "node",
				targetAnchor: e.targetAnchor,
				label: e.label,
				lineStyle: e.lineStyle,
				routing: e.routing,
				arrowHead: e.arrowHead,
				colorTheme: e.colorTheme,
				seed: e.seed,
				...e.animated ? { animated: true } : {}
			}))
		};
		const encoded = encodeUtf8Base64(JSON.stringify(canonicalDoc));
		parts.push(`<metadata id="infrasketch-document" data-format="infrasketch-v2" data-encoding="base64">${encoded}</metadata>`);
	}
	if (embeddedFontCss) parts.push(`<defs><style><![CDATA[${embeddedFontCss}]]></style></defs>`);
	if (options.background === "white") parts.push(`<rect x="0" y="0" width="${width}" height="${height}" fill="${isDark ? "#131924" : "#ffffff"}"/>`);
	parts.push(`<g transform="translate(${offsetX}, ${offsetY})">`);
	const visible = getVisibleDiagramState(filteredDoc, doc);
	for (const group of visible.visibleGroups) {
		const box = visible.effectiveGroupBoxes.get(group.id) ?? group;
		const lightTheme = COLOR_THEMES[group.colorTheme] ?? COLOR_THEMES.indigo;
		const theme = getColorTheme(group.colorTheme, exportTheme);
		const styleMeta = GROUP_STYLE_MAP[group.kind] ?? GROUP_STYLE_MAP.vpc;
		const paths = generateGroupSketchPaths(box.width, box.height, theme.groupFill, theme.groupStroke, group.seed, styleMeta.dashed, group.stackCount, styleMeta.strokeDash);
		const header = getGroupHeaderLayout(box.width, group.label, group.meta, group.stackCount);
		const headerIconPaths = ICON_PATHS[styleMeta.iconKey] ?? ICON_PATHS.server;
		const headerClipId = `svg-grp-clip-${escapeXml(group.id)}`;
		const badge = getStackBadgeLayout(box.width, group.stackCount);
		parts.push(`<g transform="translate(${box.x}, ${box.y})">`);
		for (const p of paths) {
			const dashAttr = p.strokeLineDash ? ` stroke-dasharray="${p.strokeLineDash.join(" ")}"` : "";
			parts.push(`<path d="${p.d}" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"${dashAttr}/>`);
		}
		parts.push(`<rect x="${header.x}" y="${header.y}" width="${header.width}" height="${header.height}" rx="7" fill="${surfaceBg}" fill-opacity="${isDark ? "0.94" : "0.92"}" stroke="${theme.groupStroke}" stroke-opacity="${isDark ? "0.78" : "0.35"}" stroke-width="1"/>`);
		parts.push(`<g transform="translate(${header.x + GROUP_HEADER_LAYOUT.paddingX}, ${header.y + (header.height - header.iconSize) / 2}) scale(${header.iconSize / 24})" fill="none" stroke="${theme.stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">`);
		for (const d of headerIconPaths) parts.push(`<path d="${d}"/>`);
		parts.push("</g>");
		const metaPart = group.meta ? `<tspan dx="6" fill="${mutedText}" font-size="10.5" font-weight="400" font-family="'JetBrains Mono', monospace">· ${escapeXml(group.meta)}</tspan>` : "";
		parts.push(`<clipPath id="${headerClipId}"><rect x="${header.textX}" y="${header.y}" width="${header.clipWidth}" height="${header.height}"/></clipPath>`);
		parts.push(`<g clip-path="url(#${headerClipId})">`);
		parts.push(`<text x="${header.textX}" y="${header.y + header.height / 2 + .5}" dominant-baseline="middle" fill="${theme.stroke}" font-size="13" font-weight="600" font-family="'Architects Daughter', cursive, sans-serif">${escapeXml(group.label)}${metaPart}</text>`);
		parts.push("</g>");
		if (group.collapsed) {
			const summaryLabel = visible.groupSummaries.get(group.id)?.label ?? "Container kosong";
			parts.push(`<text x="14" y="${Math.min(box.height - 14, 48)}" dominant-baseline="middle" fill="${mutedText}" font-size="10.5" font-family="'JetBrains Mono', monospace">${escapeXml(summaryLabel)}</text>`);
		}
		if (badge) {
			parts.push(`<g transform="translate(${badge.x}, ${badge.y})">`);
			parts.push(`<rect x="0" y="0" width="${badge.width}" height="${badge.height}" rx="10" fill="${lightTheme.stroke}" stroke="${surfaceBg}" stroke-width="1.5"/>`);
			parts.push(`<text x="${badge.width / 2}" y="${badge.height / 2 + .5}" text-anchor="middle" dominant-baseline="middle" fill="#ffffff" font-size="11" font-weight="700" font-family="'JetBrains Mono', monospace">${escapeXml(badge.label)}</text>`);
			parts.push("</g>");
		}
		parts.push("</g>");
	}
	for (const item of visible.visibleEdges) {
		const { edge, sourceBox: src, targetBox: tgt } = item;
		const geom = computeEdgeGeometry(edge, src, tgt);
		const theme = getColorTheme(edge.colorTheme, exportTheme);
		const paths = generateEdgeSketchPaths(geom, theme.stroke, edge.seed, edge.lineStyle === "dashed", edge.arrowHead);
		parts.push("<g>");
		for (const p of paths) {
			const dashAttr = p.strokeLineDash ? ` stroke-dasharray="${p.strokeLineDash.join(" ")}"` : "";
			parts.push(`<path d="${p.d}" fill="none" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"${dashAttr}/>`);
		}
		if (edge.label.trim()) {
			const labelText = edge.label.trim();
			const labelWidth = Math.max(46, labelText.length * 7.6 + 16);
			parts.push(`<g transform="translate(${geom.midpoint.x}, ${geom.midpoint.y})"><rect x="${-labelWidth / 2}" y="-11" width="${labelWidth}" height="22" rx="5" fill="${surfaceBg}" fill-opacity="${isDark ? "0.96" : "0.94"}" stroke="${isDark ? "#64748b" : "#e2e8f0"}" stroke-width="0.8"/><text x="0" y="1" text-anchor="middle" dominant-baseline="middle" fill="${isDark ? "#ffffff" : "#1e293b"}" font-size="12.5" font-family="'Architects Daughter', cursive, sans-serif">${escapeXml(labelText)}</text></g>`);
		}
		if (edge.animated) parts.push(`<path d="${geom.svgPath}" fill="none" stroke="${theme.stroke}" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="0.1 15" opacity="0.9"><animate attributeName="stroke-dashoffset" from="0" to="-15.1" dur="0.9s" repeatCount="indefinite"/></path>`);
		parts.push("</g>");
	}
	for (const node of visible.visibleNodes) {
		const lightTheme = COLOR_THEMES[node.colorTheme] ?? COLOR_THEMES.slate;
		const theme = getColorTheme(node.colorTheme, exportTheme);
		const paths = generateNodeSketchPaths(node.width, node.height, theme.fill, theme.stroke, node.seed, node.stackCount);
		const iconPaths = ICON_PATHS[node.iconKey] ?? ICON_PATHS.server;
		const iconBoxSize = 36;
		const iconBoxX = 12;
		const iconBoxY = (node.height - iconBoxSize) / 2;
		const textX = 58;
		const clipId = `svg-clip-${escapeXml(node.id)}`;
		const badge = getStackBadgeLayout(node.width, node.stackCount);
		parts.push(`<g transform="translate(${node.x}, ${node.y})">`);
		for (const p of paths) parts.push(`<path d="${p.d}" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"/>`);
		parts.push(`<rect x="${iconBoxX}" y="${iconBoxY}" width="${iconBoxSize}" height="${iconBoxSize}" rx="8" fill="${theme.iconBg}"/>`);
		parts.push(`<g transform="translate(19, ${iconBoxY + 7}) scale(${22 / 24})" fill="none" stroke="${theme.iconColor}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">`);
		for (const d of iconPaths) parts.push(`<path d="${d}"/>`);
		parts.push("</g>");
		parts.push(`<clipPath id="${clipId}"><rect x="${textX}" y="6" width="${Math.max(20, node.width - textX - 10)}" height="${node.height - 12}"/></clipPath>`);
		parts.push(`<g clip-path="url(#${clipId})">`);
		parts.push(`<text x="${textX}" y="${node.sublabel ? node.height / 2 - 7 : node.height / 2 + 1}" dominant-baseline="middle" fill="${isDark ? "#ffffff" : "#0f172a"}" font-size="13" font-weight="600" font-family="'Architects Daughter', cursive, sans-serif">${escapeXml(node.label)}</text>`);
		if (node.sublabel) parts.push(`<text x="${textX}" y="${node.height / 2 + 13}" dominant-baseline="middle" fill="${mutedText}" font-size="10.5" font-family="'JetBrains Mono', monospace">${escapeXml(node.sublabel)}</text>`);
		parts.push("</g>");
		if (badge) {
			parts.push(`<g transform="translate(${badge.x}, ${badge.y})">`);
			parts.push(`<rect x="0" y="0" width="${badge.width}" height="${badge.height}" rx="10" fill="${lightTheme.stroke}" stroke="${surfaceBg}" stroke-width="1.5"/>`);
			parts.push(`<text x="${badge.width / 2}" y="${badge.height / 2 + .5}" text-anchor="middle" dominant-baseline="middle" fill="#ffffff" font-size="11" font-weight="700" font-family="'JetBrains Mono', monospace">${escapeXml(badge.label)}</text>`);
			parts.push("</g>");
		}
		parts.push("</g>");
	}
	for (const item of visible.visibleTexts) {
		const theme = getColorTheme(item.colorTheme, exportTheme);
		const textClipId = `svg-txt-clip-${escapeXml(item.id)}`;
		parts.push(`<g transform="translate(${item.x}, ${item.y})">`);
		if (item.variant === "note") {
			const notePaths = generateNoteSketchPaths(item.width, item.height, theme.fill, theme.stroke, item.seed);
			for (const p of notePaths) parts.push(`<path d="${p.d}" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"/>`);
		}
		const padX = item.variant === "note" ? 12 : 4;
		const padY = item.variant === "note" ? 10 : 4;
		const textColor = item.variant === "note" ? isDark ? "#fef3c7" : "#0f172a" : theme.stroke;
		const lines = wrapSketchTextLines(item.text, Math.max(24, item.width - padX * 2));
		parts.push(`<clipPath id="${textClipId}"><rect x="4" y="4" width="${Math.max(20, item.width - 8)}" height="${Math.max(20, item.height - 8)}"/></clipPath>`);
		parts.push(`<g clip-path="url(#${textClipId})">`);
		lines.forEach((line, idx) => {
			parts.push(`<text x="${padX}" y="${padY + 12 + idx * 18}" fill="${textColor}" font-size="13" font-family="'Architects Daughter', cursive, sans-serif">${escapeXml(line || " ")}</text>`);
		});
		parts.push("</g>");
		parts.push("</g>");
	}
	parts.push("</g></svg>");
	return {
		svg: parts.join(""),
		width,
		height
	};
}
// src/utils/autoLayout.ts
const ENTRYPOINT_TYPES = /* @__PURE__ */ new Set([
	"client",
	"dns",
	"cdn",
	"firewall",
	"load-balancer",
	"k8s-ingress",
	"aws-route53",
	"aws-cloudfront",
	"aws-apigw",
	"aws-cognito",
	"gcp-lb",
	"gcp-armor",
	"azure-frontdoor"
]);
const TERMINAL_DATA_TYPES = /* @__PURE__ */ new Set([
	"database",
	"cache",
	"queue",
	"storage",
	"k8s-pvc",
	"k8s-config",
	"k8s-secret",
	"aws-s3",
	"aws-rds",
	"aws-dynamodb",
	"aws-elasticache",
	"aws-sqs",
	"aws-sns",
	"aws-kinesis",
	"gcp-cloudsql",
	"gcp-memorystore",
	"gcp-gcs",
	"gcp-bigquery",
	"gcp-pubsub",
	"azure-blob",
	"azure-cosmos",
	"azure-sql",
	"azure-servicebus"
]);
function ceilGrid(val, grid) {
	if (grid <= 1) return Math.ceil(val);
	return Math.ceil(val / grid) * grid;
}
function roundGrid(val, grid) {
	if (grid <= 1) return Math.round(val);
	return Math.round(val / grid) * grid;
}
/**
* Container-aware hierarchical DAG auto-layout.
* Lays out nested groups bottom-up, minimizes edge crossings with barycenter sorting,
* sizes containers cleanly with strict-validation padding, and updates edge anchors.
*/
function autoLayoutDiagram(doc, options = {}) {
	const direction = options.direction ?? "LR";
	const updateAnchors = options.updateAnchors ?? true;
	const grid = options.gridSize ?? 20;
	if (doc.groups.length === 0 && doc.nodes.length === 0 && doc.texts.length === 0) return doc;
	const groupMap = new Map(doc.groups.map((g) => [g.id, g]));
	const nodeMap = new Map(doc.nodes.map((n) => [n.id, n]));
	const validGroupParent = /* @__PURE__ */ new Map();
	for (const g of doc.groups) {
		let cur = g.parentId;
		const seen = /* @__PURE__ */ new Set([g.id]);
		let ok = true;
		while (cur) {
			if (seen.has(cur) || !groupMap.has(cur)) {
				ok = false;
				break;
			}
			seen.add(cur);
			cur = groupMap.get(cur)?.parentId;
		}
		validGroupParent.set(g.id, ok ? g.parentId : void 0);
	}
	const childGroupsByParent = /* @__PURE__ */ new Map();
	const childNodesByParent = /* @__PURE__ */ new Map();
	const childTextsByParent = /* @__PURE__ */ new Map();
	const ROOT_KEY = "__root__";
	const pushMap = (map, key, item) => {
		const arr = map.get(key);
		if (arr) arr.push(item);
		else map.set(key, [item]);
	};
	for (const g of doc.groups) pushMap(childGroupsByParent, validGroupParent.get(g.id) ?? ROOT_KEY, g);
	for (const n of doc.nodes) pushMap(childNodesByParent, n.parentId && groupMap.has(n.parentId) ? n.parentId : ROOT_KEY, n);
	for (const t of doc.texts) pushMap(childTextsByParent, t.parentId && groupMap.has(t.parentId) ? t.parentId : ROOT_KEY, t);
	const resolveScopeKeyForEndpoint = (id, kind, scopeKey, directKeys) => {
		if ((kind === "group" || !nodeMap.has(id) && groupMap.has(id) ? "group" : "node") === "node") {
			const directKey = `node:${id}`;
			if (directKeys.has(directKey)) return directKey;
			let curGroupId = nodeMap.get(id)?.parentId;
			const seen = /* @__PURE__ */ new Set();
			while (curGroupId && !seen.has(curGroupId)) {
				seen.add(curGroupId);
				const gKey = `group:${curGroupId}`;
				if (directKeys.has(gKey)) return gKey;
				curGroupId = validGroupParent.get(curGroupId);
			}
			return null;
		}
		const directKey = `group:${id}`;
		if (directKeys.has(directKey)) return directKey;
		let curGroupId = validGroupParent.get(id);
		const seen = /* @__PURE__ */ new Set([id]);
		while (curGroupId && !seen.has(curGroupId)) {
			seen.add(curGroupId);
			const gKey = `group:${curGroupId}`;
			if (directKeys.has(gKey)) return gKey;
			curGroupId = validGroupParent.get(curGroupId);
		}
		return null;
	};
	const childrenRelative = /* @__PURE__ */ new Map();
	const computedGroupSize = /* @__PURE__ */ new Map();
	const layoutScope = (scopeKey) => {
		const directGroups = childGroupsByParent.get(scopeKey) ?? [];
		const directNodes = childNodesByParent.get(scopeKey) ?? [];
		const directTexts = childTextsByParent.get(scopeKey) ?? [];
		for (const cg of directGroups) {
			const size = layoutScope(cg.id);
			computedGroupSize.set(cg.id, size);
		}
		const items = [...directGroups.map((g) => {
			const size = computedGroupSize.get(g.id) ?? {
				width: g.width,
				height: g.height
			};
			return {
				key: `group:${g.id}`,
				kind: "group",
				id: g.id,
				width: size.width,
				height: size.height,
				stackExtra: normalizeStackCount(g.stackCount) > 1 ? 10 : 0
			};
		}), ...directNodes.map((n) => ({
			key: `node:${n.id}`,
			kind: "node",
			id: n.id,
			width: Math.max(110, n.width),
			height: Math.max(60, n.height),
			stackExtra: normalizeStackCount(n.stackCount) > 1 ? 10 : 0,
			typeHint: n.type
		}))];
		const directKeys = new Set(items.map((i) => i.key));
		new Map(items.map((i) => [i.key, i]));
		const adj = /* @__PURE__ */ new Map();
		const inDeg = /* @__PURE__ */ new Map();
		const outDeg = /* @__PURE__ */ new Map();
		for (const item of items) {
			adj.set(item.key, /* @__PURE__ */ new Set());
			inDeg.set(item.key, 0);
			outDeg.set(item.key, 0);
		}
		for (const edge of doc.edges) {
			const srcKey = resolveScopeKeyForEndpoint(edge.sourceId, edge.sourceKind, scopeKey, directKeys);
			const tgtKey = resolveScopeKeyForEndpoint(edge.targetId, edge.targetKind, scopeKey, directKeys);
			if (!srcKey || !tgtKey || srcKey === tgtKey) continue;
			const neighbors = adj.get(srcKey);
			if (!neighbors.has(tgtKey)) {
				neighbors.add(tgtKey);
				outDeg.set(srcKey, (outDeg.get(srcKey) ?? 0) + 1);
				inDeg.set(tgtKey, (inDeg.get(tgtKey) ?? 0) + 1);
			}
		}
		const dagAdj = /* @__PURE__ */ new Map();
		for (const item of items) dagAdj.set(item.key, []);
		const visitState = /* @__PURE__ */ new Map();
		const sortedKeys = items.map((i) => i.key).sort((a, b) => (inDeg.get(a) ?? 0) - (inDeg.get(b) ?? 0) || a.localeCompare(b));
		const dfs = (u) => {
			visitState.set(u, 1);
			const neighbors = [...adj.get(u) ?? []].sort();
			for (const v of neighbors) {
				const st = visitState.get(v) ?? 0;
				if (st === 1) continue;
				dagAdj.get(u).push(v);
				if (st === 0) dfs(v);
			}
			visitState.set(u, 2);
		};
		for (const k of sortedKeys) if ((visitState.get(k) ?? 0) === 0) dfs(k);
		const rank = /* @__PURE__ */ new Map();
		const topoInDeg = /* @__PURE__ */ new Map();
		for (const k of items.map((i) => i.key)) {
			rank.set(k, 0);
			topoInDeg.set(k, 0);
		}
		for (const [, targets] of dagAdj.entries()) for (const v of targets) topoInDeg.set(v, (topoInDeg.get(v) ?? 0) + 1);
		const queue = items.map((i) => i.key).filter((k) => (topoInDeg.get(k) ?? 0) === 0);
		let head = 0;
		while (head < queue.length) {
			const u = queue[head++];
			const uRank = rank.get(u) ?? 0;
			for (const v of dagAdj.get(u) ?? []) {
				rank.set(v, Math.max(rank.get(v) ?? 0, uRank + 1));
				const rem = (topoInDeg.get(v) ?? 0) - 1;
				topoInDeg.set(v, rem);
				if (rem === 0) queue.push(v);
			}
		}
		let maxRank = 0;
		for (const r of rank.values()) maxRank = Math.max(maxRank, r);
		if (maxRank > 0) for (const item of items) {
			const degIn = inDeg.get(item.key) ?? 0;
			const degOut = outDeg.get(item.key) ?? 0;
			if (degIn === 0 && degOut === 0 && item.typeHint) {
				if (ENTRYPOINT_TYPES.has(item.typeHint)) rank.set(item.key, 0);
				else if (TERMINAL_DATA_TYPES.has(item.typeHint)) rank.set(item.key, maxRank);
			} else if (degOut === 0 && item.typeHint && TERMINAL_DATA_TYPES.has(item.typeHint)) rank.set(item.key, maxRank);
		}
		const layers = /* @__PURE__ */ new Map();
		for (const item of items) {
			const r = rank.get(item.key) ?? 0;
			pushMap(layers, r, item);
		}
		const rankKeys = [...layers.keys()].sort((a, b) => a - b);
		const revAdj = /* @__PURE__ */ new Map();
		for (const item of items) revAdj.set(item.key, []);
		for (const [u, targets] of dagAdj.entries()) for (const v of targets) revAdj.get(v).push(u);
		for (const r of rankKeys) layers.get(r).sort((a, b) => a.id.localeCompare(b.id));
		const orderItemsByNeighbors = (layerItems, neighborIndexMap, getNeighbors) => {
			return [...layerItems].sort((a, b) => {
				const na = getNeighbors(a.key).filter((k) => neighborIndexMap.has(k));
				const nb = getNeighbors(b.key).filter((k) => neighborIndexMap.has(k));
				const avgA = na.length > 0 ? na.reduce((s, k) => s + neighborIndexMap.get(k), 0) / na.length : Number.MAX_SAFE_INTEGER;
				const avgB = nb.length > 0 ? nb.reduce((s, k) => s + neighborIndexMap.get(k), 0) / nb.length : Number.MAX_SAFE_INTEGER;
				if (avgA !== avgB) return avgA - avgB;
				return a.id.localeCompare(b.id);
			});
		};
		for (let pass = 0; pass < 2; pass++) {
			for (let i = 1; i < rankKeys.length; i++) {
				const prevMap = /* @__PURE__ */ new Map();
				layers.get(rankKeys[i - 1]).forEach((it, idx) => prevMap.set(it.key, idx));
				const r = rankKeys[i];
				layers.set(r, orderItemsByNeighbors(layers.get(r), prevMap, (k) => revAdj.get(k) ?? []));
			}
			for (let i = rankKeys.length - 2; i >= 0; i--) {
				const nextMap = /* @__PURE__ */ new Map();
				layers.get(rankKeys[i + 1]).forEach((it, idx) => nextMap.set(it.key, idx));
				const r = rankKeys[i];
				layers.set(r, orderItemsByNeighbors(layers.get(r), nextMap, (k) => dagAdj.get(k) ?? []));
			}
		}
		const placed = [];
		const primaryGap = 80;
		const crossGap = direction === "LR" ? 44 : 60;
		const explicitLayout = (scopeKey === ROOT_KEY ? void 0 : groupMap.get(scopeKey))?.layout;
		if (items.length > 0 && explicitLayout && explicitLayout !== "free") {
			const stackGap = 24;
			const ordered = [...items].sort((a, b) => a.id.localeCompare(b.id));
			if (explicitLayout === "vstack") {
				let curY = 0;
				for (const it of ordered) {
					placed.push({
						kind: it.kind,
						id: it.id,
						x: 0,
						y: curY,
						width: it.width,
						height: it.height
					});
					curY = ceilGrid(curY + it.height + it.stackExtra + stackGap, grid);
				}
			} else if (explicitLayout === "hstack") {
				let curX = 0;
				for (const it of ordered) {
					placed.push({
						kind: it.kind,
						id: it.id,
						x: curX,
						y: 0,
						width: it.width,
						height: it.height
					});
					curX = ceilGrid(curX + it.width + it.stackExtra + stackGap, grid);
				}
			} else {
				const cols = Math.max(2, Math.ceil(Math.sqrt(ordered.length)));
				const colW = new Array(cols).fill(0);
				const rows = Math.ceil(ordered.length / cols);
				const rowH = new Array(rows).fill(0);
				ordered.forEach((it, i) => {
					colW[i % cols] = Math.max(colW[i % cols], it.width + it.stackExtra);
					rowH[Math.floor(i / cols)] = Math.max(rowH[Math.floor(i / cols)], it.height + it.stackExtra);
				});
				const colX = [];
				let cx = 0;
				for (let c = 0; c < cols; c++) {
					colX.push(cx);
					cx = ceilGrid(cx + colW[c] + stackGap, grid);
				}
				const rowY = [];
				let cy = 0;
				for (let r = 0; r < rows; r++) {
					rowY.push(cy);
					cy = ceilGrid(cy + rowH[r] + stackGap, grid);
				}
				ordered.forEach((it, i) => {
					placed.push({
						kind: it.kind,
						id: it.id,
						x: colX[i % cols],
						y: rowY[Math.floor(i / cols)],
						width: it.width,
						height: it.height
					});
				});
			}
		} else if (items.length > 0) {
			if (direction === "LR") {
				const colHeights = rankKeys.map((r) => {
					const list = layers.get(r);
					return list.reduce((sum, it) => sum + it.height + it.stackExtra, 0) + Math.max(0, list.length - 1) * crossGap;
				});
				const maxColHeight = Math.max(...colHeights, 0);
				let curX = 0;
				rankKeys.forEach((r, idx) => {
					const list = layers.get(r);
					const colW = Math.max(...list.map((it) => it.width + it.stackExtra));
					const colH = colHeights[idx];
					let curY = roundGrid(Math.max(0, (maxColHeight - colH) / 2), grid);
					for (const it of list) {
						const x = roundGrid(curX + (colW - (it.width + it.stackExtra)) / 2, grid);
						const y = curY;
						placed.push({
							kind: it.kind,
							id: it.id,
							x,
							y,
							width: it.width,
							height: it.height
						});
						curY = ceilGrid(y + it.height + it.stackExtra + crossGap, grid);
					}
					curX = ceilGrid(curX + colW + primaryGap, grid);
				});
			} else {
				const rowWidths = rankKeys.map((r) => {
					const list = layers.get(r);
					return list.reduce((sum, it) => sum + it.width + it.stackExtra, 0) + Math.max(0, list.length - 1) * crossGap;
				});
				const maxRowWidth = Math.max(...rowWidths, 0);
				let curY = 0;
				rankKeys.forEach((r, idx) => {
					const list = layers.get(r);
					const rowH = Math.max(...list.map((it) => it.height + it.stackExtra));
					const rowW = rowWidths[idx];
					let curX = roundGrid(Math.max(0, (maxRowWidth - rowW) / 2), grid);
					for (const it of list) {
						const x = curX;
						const y = roundGrid(curY + (rowH - (it.height + it.stackExtra)) / 2, grid);
						placed.push({
							kind: it.kind,
							id: it.id,
							x,
							y,
							width: it.width,
							height: it.height
						});
						curX = ceilGrid(x + it.width + it.stackExtra + crossGap, grid);
					}
					curY = ceilGrid(curY + rowH + primaryGap, grid);
				});
			}
		}
		if (directTexts.length > 0) {
			const contentMaxY = placed.length > 0 ? Math.max(...placed.map((p) => p.y + p.height)) : -40;
			let tx = 0;
			const ty = placed.length > 0 ? ceilGrid(contentMaxY + 40, grid) : 0;
			for (const t of directTexts) {
				const tw = Math.max(100, t.width);
				const th = Math.max(44, t.height);
				placed.push({
					kind: "text",
					id: t.id,
					x: tx,
					y: ty,
					width: tw,
					height: th
				});
				tx = ceilGrid(tx + tw + 40, grid);
			}
		}
		if (placed.length === 0) {
			childrenRelative.set(scopeKey, []);
			if (scopeKey === ROOT_KEY) return {
				width: 0,
				height: 0
			};
			const orig = groupMap.get(scopeKey);
			return {
				width: Math.max(200, roundGrid(orig?.width ?? 320, grid)),
				height: Math.max(140, roundGrid(orig?.height ?? 220, grid))
			};
		}
		const stackExtraFor = (p) => {
			if (p.kind === "group") {
				const g = groupMap.get(p.id);
				return g && normalizeStackCount(g.stackCount) > 1 ? 10 : 0;
			}
			if (p.kind === "node") {
				const n = nodeMap.get(p.id);
				return n && normalizeStackCount(n.stackCount) > 1 ? 10 : 0;
			}
			return 0;
		};
		const minX = Math.min(...placed.map((p) => p.x));
		const minY = Math.min(...placed.map((p) => p.y));
		const maxX = Math.max(...placed.map((p) => p.x + p.width + stackExtraFor(p)));
		const maxY = Math.max(...placed.map((p) => p.y + p.height + stackExtraFor(p)));
		if (scopeKey === ROOT_KEY) {
			const originX = 60;
			const originY = 60;
			const shifted = placed.map((p) => ({
				...p,
				x: roundGrid(p.x - minX + originX, grid),
				y: roundGrid(p.y - minY + originY, grid)
			}));
			childrenRelative.set(scopeKey, shifted);
			return {
				width: maxX - minX,
				height: maxY - minY
			};
		}
		const padTop = directGroups.length > 0 ? 58 : 52;
		const padSide = 44;
		const padBottom = 44;
		const shifted = placed.map((p) => ({
			...p,
			x: roundGrid(p.x - minX + padSide, grid),
			y: roundGrid(p.y - minY + padTop, grid)
		}));
		childrenRelative.set(scopeKey, shifted);
		const contentW = maxX - minX;
		const contentH = maxY - minY;
		return {
			width: Math.max(200, ceilGrid(contentW + 88, grid)),
			height: Math.max(140, ceilGrid(contentH + padTop + padBottom, grid))
		};
	};
	layoutScope(ROOT_KEY);
	const absGroupPos = /* @__PURE__ */ new Map();
	const absNodePos = /* @__PURE__ */ new Map();
	const absTextPos = /* @__PURE__ */ new Map();
	const propagate = (scopeKey, offsetX, offsetY) => {
		const boxes = childrenRelative.get(scopeKey) ?? [];
		for (const box of boxes) {
			const absX = offsetX + box.x;
			const absY = offsetY + box.y;
			if (box.kind === "group") {
				absGroupPos.set(box.id, {
					x: absX,
					y: absY,
					width: box.width,
					height: box.height
				});
				propagate(box.id, absX, absY);
			} else if (box.kind === "node") absNodePos.set(box.id, {
				x: absX,
				y: absY,
				width: box.width,
				height: box.height
			});
			else absTextPos.set(box.id, {
				x: absX,
				y: absY,
				width: box.width,
				height: box.height
			});
		}
	};
	propagate(ROOT_KEY, 0, 0);
	const nextGroups = sortGroupsRespectingNesting(doc.groups.map((g) => {
		const pos = absGroupPos.get(g.id);
		return pos ? {
			...g,
			...pos
		} : g;
	}));
	const nextNodes = doc.nodes.map((n) => {
		const pos = absNodePos.get(n.id);
		return pos ? {
			...n,
			...pos
		} : n;
	});
	const nextTexts = doc.texts.map((t) => {
		const pos = absTextPos.get(t.id);
		return pos ? {
			...t,
			...pos
		} : t;
	});
	const laidOutDoc = {
		...doc,
		groups: nextGroups,
		nodes: nextNodes,
		texts: nextTexts
	};
	if (!updateAnchors) return laidOutDoc;
	const nextEdges = laidOutDoc.edges.map((edge) => {
		const src = resolveEdgeEndpoint(laidOutDoc, edge.sourceId, edge.sourceKind);
		const tgt = resolveEdgeEndpoint(laidOutDoc, edge.targetId, edge.targetKind);
		if (!src || !tgt) return edge;
		const { sourceAnchor, targetAnchor } = pickBestAnchorPair(src, tgt);
		const scx = src.x + src.width / 2;
		const scy = src.y + src.height / 2;
		const tcx = tgt.x + tgt.width / 2;
		const tcy = tgt.y + tgt.height / 2;
		const alignedStraight = Math.abs(scy - tcy) <= 24 || Math.abs(scx - tcx) <= 24;
		return {
			...edge,
			sourceAnchor,
			targetAnchor,
			routing: alignedStraight ? "straight" : "curved"
		};
	});
	return {
		...laidOutDoc,
		edges: nextEdges
	};
}
function isPlainObject$1(val) {
	return Boolean(val && typeof val === "object" && !Array.isArray(val));
}
function computeSafeNodeWidth(label, baseWidth = 184) {
	if (label.length <= 22) return baseWidth;
	const needed = Math.ceil((label.length * 6.5 + 76) / 20) * 20;
	return Math.max(baseWidth, needed);
}
/**
* Hydrates a semantic InfraSketch JSON (which may omit x, y, width, height, seed,
* iconKey, provider, colorTheme, or edge anchors) using catalog defaults and runs
* `autoLayoutDiagram` to produce a valid, strict-clean v2 document.
*/
function hydrateAndLayoutSemanticSpec(raw, options = {}) {
	if (!isPlainObject$1(raw)) return {
		ok: false,
		error: "Input must be a JSON object."
	};
	if (!Array.isArray(raw.nodes) || !Array.isArray(raw.edges)) return {
		ok: false,
		error: "Input JSON must include \"nodes\" and \"edges\" arrays."
	};
	const catalogCompById = new Map(CATALOG_COMPONENTS.map((c) => [c.id, c]));
	const catalogGrpByKind = new Map(CATALOG_GROUPS.map((g) => [g.kind, g]));
	let seedCounter = 1001;
	const groups = (Array.isArray(raw.groups) ? raw.groups.filter(isPlainObject$1) : []).map((g, idx) => {
		const kind = VALID_GROUP_KINDS.has(g.kind) ? g.kind : "vpc";
		const def = catalogGrpByKind.get(kind);
		const stackCount = normalizeStackCount(typeof g.stackCount === "number" ? g.stackCount : void 0);
		const layout = VALID_GROUP_LAYOUTS.has(g.layout) && g.layout !== "free" ? g.layout : void 0;
		const collapsed = g.collapsed === true ? true : void 0;
		return {
			id: typeof g.id === "string" && g.id.trim() ? g.id.trim() : `grp-${idx + 1}`,
			kind,
			label: typeof g.label === "string" && g.label.trim() ? g.label.trim() : def?.label ?? "VPC Network",
			meta: typeof g.meta === "string" ? g.meta : "",
			x: typeof g.x === "number" && Number.isFinite(g.x) ? g.x : 0,
			y: typeof g.y === "number" && Number.isFinite(g.y) ? g.y : 0,
			width: typeof g.width === "number" && Number.isFinite(g.width) && g.width >= 160 ? g.width : def?.defaultWidth ?? 360,
			height: typeof g.height === "number" && Number.isFinite(g.height) && g.height >= 120 ? g.height : def?.defaultHeight ?? 240,
			colorTheme: VALID_THEMES.has(g.colorTheme) ? g.colorTheme : def?.colorTheme ?? "indigo",
			seed: typeof g.seed === "number" && Number.isFinite(g.seed) ? g.seed : seedCounter++,
			...stackCount > 1 ? { stackCount } : {},
			...layout ? { layout } : {},
			...collapsed ? { collapsed } : {},
			parentId: typeof g.parentId === "string" && g.parentId.trim() ? g.parentId.trim() : void 0,
			locked: Boolean(g.locked)
		};
	});
	const nodes = raw.nodes.filter(isPlainObject$1).map((n, idx) => {
		const type = typeof n.type === "string" && n.type.trim() ? n.type.trim() : "server";
		const comp = catalogCompById.get(type);
		const label = typeof n.label === "string" && n.label.trim() ? n.label.trim() : comp?.label ?? type;
		const provider = VALID_PROVIDERS.has(n.provider) ? n.provider : comp?.provider ?? "generic";
		const iconKey = typeof n.iconKey === "string" && ICON_PATHS[n.iconKey] ? n.iconKey : comp?.iconKey ?? "server";
		const colorTheme = VALID_THEMES.has(n.colorTheme) ? n.colorTheme : comp?.colorTheme ?? "slate";
		const stackCount = normalizeStackCount(typeof n.stackCount === "number" ? n.stackCount : void 0);
		return {
			id: typeof n.id === "string" && n.id.trim() ? n.id.trim() : `node-${idx + 1}`,
			type,
			provider,
			label,
			sublabel: typeof n.sublabel === "string" ? n.sublabel : comp?.defaultSublabel ?? "",
			iconKey,
			x: typeof n.x === "number" && Number.isFinite(n.x) ? n.x : 0,
			y: typeof n.y === "number" && Number.isFinite(n.y) ? n.y : 0,
			width: typeof n.width === "number" && Number.isFinite(n.width) && n.width >= 110 ? n.width : computeSafeNodeWidth(label, 184),
			height: typeof n.height === "number" && Number.isFinite(n.height) && n.height >= 60 ? n.height : 76,
			colorTheme,
			seed: typeof n.seed === "number" && Number.isFinite(n.seed) ? n.seed : seedCounter++,
			...stackCount > 1 ? { stackCount } : {},
			parentId: typeof n.parentId === "string" && n.parentId.trim() ? n.parentId.trim() : void 0,
			locked: Boolean(n.locked)
		};
	});
	const texts = (Array.isArray(raw.texts) ? raw.texts.filter(isPlainObject$1) : []).map((t, idx) => ({
		id: typeof t.id === "string" && t.id.trim() ? t.id.trim() : `txt-${idx + 1}`,
		text: typeof t.text === "string" ? t.text : "Catatan",
		variant: t.variant === "text" ? "text" : "note",
		x: typeof t.x === "number" && Number.isFinite(t.x) ? t.x : 0,
		y: typeof t.y === "number" && Number.isFinite(t.y) ? t.y : 0,
		width: typeof t.width === "number" && Number.isFinite(t.width) && t.width >= 100 ? t.width : 180,
		height: typeof t.height === "number" && Number.isFinite(t.height) && t.height >= 44 ? t.height : 72,
		colorTheme: VALID_THEMES.has(t.colorTheme) ? t.colorTheme : "amber",
		seed: typeof t.seed === "number" && Number.isFinite(t.seed) ? t.seed : seedCounter++,
		parentId: typeof t.parentId === "string" && t.parentId.trim() ? t.parentId.trim() : void 0,
		locked: Boolean(t.locked)
	}));
	const groupIds = new Set(groups.map((g) => g.id));
	const nodeIds = new Set(nodes.map((n) => n.id));
	const edges = raw.edges.filter(isPlainObject$1).map((e, idx) => {
		const sourceId = typeof e.sourceId === "string" ? e.sourceId.trim() : "";
		const targetId = typeof e.targetId === "string" ? e.targetId.trim() : "";
		if (!sourceId || !targetId) return null;
		const sourceKind = e.sourceKind === "group" || !nodeIds.has(sourceId) && groupIds.has(sourceId) ? "group" : "node";
		const targetKind = e.targetKind === "group" || !nodeIds.has(targetId) && groupIds.has(targetId) ? "group" : "node";
		const srcOk = sourceKind === "group" ? groupIds.has(sourceId) : nodeIds.has(sourceId);
		const tgtOk = targetKind === "group" ? groupIds.has(targetId) : nodeIds.has(targetId);
		if (!srcOk || !tgtOk) return null;
		if (sourceKind === targetKind && sourceId === targetId) return null;
		return {
			id: typeof e.id === "string" && e.id.trim() ? e.id.trim() : `edge-${idx + 1}`,
			sourceId,
			sourceKind,
			sourceAnchor: VALID_ANCHORS.has(e.sourceAnchor) ? e.sourceAnchor : "right",
			targetId,
			targetKind,
			targetAnchor: VALID_ANCHORS.has(e.targetAnchor) ? e.targetAnchor : "left",
			label: typeof e.label === "string" ? e.label : "",
			lineStyle: e.lineStyle === "dashed" ? "dashed" : "solid",
			routing: VALID_ROUTINGS.has(e.routing) ? e.routing : "curved",
			arrowHead: VALID_ARROWS.has(e.arrowHead) ? e.arrowHead : "end",
			colorTheme: VALID_THEMES.has(e.colorTheme) ? e.colorTheme : "slate",
			seed: typeof e.seed === "number" && Number.isFinite(e.seed) ? e.seed : seedCounter++,
			...e.animated === true ? { animated: true } : {}
		};
	}).filter((e) => e !== null);
	return {
		ok: true,
		doc: autoLayoutDiagram({
			version: 2,
			title: typeof raw.title === "string" && raw.title.trim() ? raw.title.trim() : "Laid-Out Architecture",
			updatedAt: typeof raw.updatedAt === "string" && raw.updatedAt.trim() ? raw.updatedAt : (/* @__PURE__ */ new Date()).toISOString(),
			groups,
			nodes,
			texts,
			edges
		}, options)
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
function checkLocked(raw, kind, id, errors) {
	if (raw.locked !== void 0 && typeof raw.locked !== "boolean") errors.push({
		severity: "error",
		code: "INVALID_LOCKED",
		message: `${kind} "${id}" has invalid locked value "${String(raw.locked)}". Expected a boolean.`,
		elementKind: kind,
		elementId: id
	});
}
function checkStackCount(raw, kind, id, errors) {
	if (raw.stackCount === void 0) return;
	if (typeof raw.stackCount !== "number" || !Number.isFinite(raw.stackCount) || !Number.isInteger(raw.stackCount) || raw.stackCount < 1 || raw.stackCount > 99) errors.push({
		severity: "error",
		code: "INVALID_STACK_COUNT",
		message: `${kind} "${id}" has invalid stackCount "${String(raw.stackCount)}". Expected an integer between 1 and 99.`,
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
		checkStackCount(entry, "group", id, errors);
		checkLocked(entry, "group", id, errors);
		if (entry.layout !== void 0 && !VALID_GROUP_LAYOUTS.has(entry.layout)) errors.push({
			severity: "error",
			code: "INVALID_GROUP_LAYOUT",
			message: `group "${id}" has invalid layout "${String(entry.layout)}". Valid layouts: ${[...VALID_GROUP_LAYOUTS].join(", ")}.`,
			elementKind: "group",
			elementId: id
		});
		if (entry.collapsed !== void 0 && typeof entry.collapsed !== "boolean") errors.push({
			severity: "error",
			code: "INVALID_GROUP_COLLAPSED",
			message: `group "${id}" has invalid collapsed value "${String(entry.collapsed)}". Expected a boolean.`,
			elementKind: "group",
			elementId: id
		});
		const box = checkBoxGeometry(entry, "group", id, 160, 120, errors);
		if (box && unique) {
			box.stackExtra = typeof entry.stackCount === "number" && normalizeStackCount(entry.stackCount) > 1 ? 10 : 0;
			groupBoxes.push(box);
		}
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
			message: `node "${id}" uses custom/unlisted type "${entry.type}" (not one of the ${CATALOG_COMPONENTS.length} catalog component IDs).`,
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
		checkStackCount(entry, "node", id, errors);
		checkLocked(entry, "node", id, errors);
		const box = checkBoxGeometry(entry, "node", id, 110, 60, errors);
		if (box && unique) {
			box.stackExtra = typeof entry.stackCount === "number" && normalizeStackCount(entry.stackCount) > 1 ? 10 : 0;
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
		checkLocked(entry, "text", id, errors);
		const box = checkBoxGeometry(entry, "text", id, 100, 44, errors);
		if (box && unique) {
			textBoxes.push(box);
			if (typeof entry.text === "string" && entry.text.trim()) {
				const padX = entry.variant === "text" ? 4 : 12;
				const padY = entry.variant === "text" ? 4 : 10;
				const wrapped = wrapSketchTextLines(entry.text, Math.max(24, box.width - padX * 2));
				if (padY + wrapped.length * 18 > box.height + 6) warnings.push({
					severity: "warning",
					code: "TEXT_MAY_OVERFLOW",
					message: `text "${id}" wraps to ${wrapped.length} lines and may clip inside height ${box.height}px; increase height or shorten text.`,
					elementKind: "text",
					elementId: id
				});
			}
		}
		if (typeof entry.parentId === "string" && entry.parentId.trim() && !groupIds.has(entry.parentId.trim())) errors.push({
			severity: "error",
			code: "DANGLING_PARENT",
			message: `text "${id}" references non-existent parentId "${entry.parentId}".`,
			elementKind: "text",
			elementId: id
		});
	});
	const edgeIds = /* @__PURE__ */ new Set();
	const seenEdgePairs = /* @__PURE__ */ new Set();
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
		else if (srcId && tgtId && srcValid && tgtValid) {
			const pairKey = `${srcKind}:${srcId}->${tgtKind}:${tgtId}`;
			if (seenEdgePairs.has(pairKey)) warnings.push({
				severity: "warning",
				code: "DUPLICATE_EDGE",
				message: `edge "${id}" duplicates an existing connection from "${srcId}" to "${tgtId}".`,
				elementKind: "edge",
				elementId: id
			});
			else seenEdgePairs.add(pairKey);
		}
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
		if (entry.animated !== void 0 && typeof entry.animated !== "boolean") errors.push({
			severity: "error",
			code: "INVALID_EDGE_ANIMATED",
			message: `edge "${id}" has invalid animated "${String(entry.animated)}". Must be a boolean.`,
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
			const effectiveItem = item.stackExtra ? {
				...item,
				width: item.width + item.stackExtra,
				height: item.height + item.stackExtra
			} : item;
			if (parent && !isInsideParent(effectiveItem, parent)) warnings.push({
				severity: "warning",
				code: "OUTSIDE_PARENT_BOUNDS",
				message: `${kind} "${item.id}"${item.stackExtra ? " (including stack card offset)" : ""} extends outside its parent group "${parent.id}" bounds.`,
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
	if (normalizedDoc && options.autoFixContainment && normalizedDoc.groups.length > 0) {
		normalizedDoc = inferContainment(normalizedDoc);
		const fixedGroupParents = new Map(normalizedDoc.groups.map((g) => [g.id, g.parentId]));
		const fixedNodeParents = new Map(normalizedDoc.nodes.map((n) => [n.id, n.parentId]));
		const fixedTextParents = new Map(normalizedDoc.texts.map((t) => [t.id, t.parentId]));
		for (const g of groupBoxes) g.parentId = fixedGroupParents.get(g.id);
		for (const n of nodeBoxes) n.parentId = fixedNodeParents.get(n.id);
		for (const t of textBoxes) t.parentId = fixedTextParents.get(t.id);
	}
	if (normalizedDoc) {
		const parsedGroupById = new Map(normalizedDoc.groups.map((g) => [g.id, g]));
		const checkHeaderPillOverlap = (item, kind) => {
			if (!item.parentId) return;
			const parent = parsedGroupById.get(item.parentId);
			if (!parent) return;
			const header = getGroupHeaderLayout(parent.width, parent.label, parent.meta, parent.stackCount);
			const pillRect = {
				x: parent.x + header.x,
				y: parent.y + header.y,
				width: header.width,
				height: header.height
			};
			if (isInsideParent(item, parent) && strictOverlap(item, pillRect)) warnings.push({
				severity: "warning",
				code: "CHILD_OVERLAPS_GROUP_HEADER",
				message: `${kind} "${item.id}" overlaps the interior header pill of parent group "${parent.id}"; leave at least 48-52px top padding.`,
				elementKind: kind,
				elementId: item.id
			});
		};
		groupBoxes.forEach((g) => {
			checkContainment(g, "group", normalizedDoc.groups);
			checkHeaderPillOverlap(g, "group");
			const grpDoc = parsedGroupById.get(g.id);
			if (grpDoc) {
				const header = getGroupHeaderLayout(grpDoc.width, grpDoc.label, grpDoc.meta, grpDoc.stackCount);
				if (GROUP_HEADER_LAYOUT.paddingX * 2 + GROUP_HEADER_LAYOUT.iconSize + GROUP_HEADER_LAYOUT.iconGap + grpDoc.label.length * 7.6 + (grpDoc.meta.trim() ? 14 + grpDoc.meta.trim().length * 6.5 : 0) > header.width + 18) warnings.push({
					severity: "warning",
					code: "GROUP_HEADER_MAY_CLIP",
					message: `group "${grpDoc.id}" header "${grpDoc.label}" may clip inside width ${grpDoc.width}px; shorten label/meta or widen group.`,
					elementKind: "group",
					elementId: grpDoc.id
				});
			}
		});
		nodeBoxes.forEach((n) => {
			checkContainment(n, "node", normalizedDoc.groups);
			checkHeaderPillOverlap(n, "node");
		});
		textBoxes.forEach((t) => {
			checkContainment(t, "text", normalizedDoc.groups);
			checkHeaderPillOverlap(t, "text");
		});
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
// node_modules/yaml/dist/nodes/identity.js
var require_identity = /* @__PURE__ */ __commonJSMin(((exports) => {
	const ALIAS = Symbol.for("yaml.alias");
	const DOC = Symbol.for("yaml.document");
	const MAP = Symbol.for("yaml.map");
	const PAIR = Symbol.for("yaml.pair");
	const SCALAR = Symbol.for("yaml.scalar");
	const SEQ = Symbol.for("yaml.seq");
	const NODE_TYPE = Symbol.for("yaml.node.type");
	const isAlias = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === ALIAS;
	const isDocument = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === DOC;
	const isMap = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === MAP;
	const isPair = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === PAIR;
	const isScalar = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === SCALAR;
	const isSeq = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === SEQ;
	function isCollection(node) {
		if (node && typeof node === "object") switch (node[NODE_TYPE]) {
			case MAP:
			case SEQ: return true;
		}
		return false;
	}
	function isNode(node) {
		if (node && typeof node === "object") switch (node[NODE_TYPE]) {
			case ALIAS:
			case MAP:
			case SCALAR:
			case SEQ: return true;
		}
		return false;
	}
	const hasAnchor = (node) => (isScalar(node) || isCollection(node)) && !!node.anchor;
	exports.ALIAS = ALIAS;
	exports.DOC = DOC;
	exports.MAP = MAP;
	exports.NODE_TYPE = NODE_TYPE;
	exports.PAIR = PAIR;
	exports.SCALAR = SCALAR;
	exports.SEQ = SEQ;
	exports.hasAnchor = hasAnchor;
	exports.isAlias = isAlias;
	exports.isCollection = isCollection;
	exports.isDocument = isDocument;
	exports.isMap = isMap;
	exports.isNode = isNode;
	exports.isPair = isPair;
	exports.isScalar = isScalar;
	exports.isSeq = isSeq;
}));
// node_modules/yaml/dist/visit.js
var require_visit = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	const BREAK = Symbol("break visit");
	const SKIP = Symbol("skip children");
	const REMOVE = Symbol("remove node");
	/**
	* Apply a visitor to an AST node or document.
	*
	* Walks through the tree (depth-first) starting from `node`, calling a
	* `visitor` function with three arguments:
	*   - `key`: For sequence values and map `Pair`, the node's index in the
	*     collection. Within a `Pair`, `'key'` or `'value'`, correspondingly.
	*     `null` for the root node.
	*   - `node`: The current node.
	*   - `path`: The ancestry of the current node.
	*
	* The return value of the visitor may be used to control the traversal:
	*   - `undefined` (default): Do nothing and continue
	*   - `visit.SKIP`: Do not visit the children of this node, continue with next
	*     sibling
	*   - `visit.BREAK`: Terminate traversal completely
	*   - `visit.REMOVE`: Remove the current node, then continue with the next one
	*   - `Node`: Replace the current node, then continue by visiting it
	*   - `number`: While iterating the items of a sequence or map, set the index
	*     of the next step. This is useful especially if the index of the current
	*     node has changed.
	*
	* If `visitor` is a single function, it will be called with all values
	* encountered in the tree, including e.g. `null` values. Alternatively,
	* separate visitor functions may be defined for each `Map`, `Pair`, `Seq`,
	* `Alias` and `Scalar` node. To define the same visitor function for more than
	* one node type, use the `Collection` (map and seq), `Value` (map, seq & scalar)
	* and `Node` (alias, map, seq & scalar) targets. Of all these, only the most
	* specific defined one will be used for each node.
	*/
	function visit(node, visitor) {
		const visitor_ = initVisitor(visitor);
		if (identity.isDocument(node)) {
			if (visit_(null, node.contents, visitor_, Object.freeze([node])) === REMOVE) node.contents = null;
		} else visit_(null, node, visitor_, Object.freeze([]));
	}
	/** Terminate visit traversal completely */
	visit.BREAK = BREAK;
	/** Do not visit the children of the current node */
	visit.SKIP = SKIP;
	/** Remove the current node */
	visit.REMOVE = REMOVE;
	function visit_(key, node, visitor, path) {
		const ctrl = callVisitor(key, node, visitor, path);
		if (identity.isNode(ctrl) || identity.isPair(ctrl)) {
			replaceNode(key, path, ctrl);
			return visit_(key, ctrl, visitor, path);
		}
		if (typeof ctrl !== "symbol") {
			if (identity.isCollection(node)) {
				path = Object.freeze(path.concat(node));
				for (let i = 0; i < node.items.length; ++i) {
					const ci = visit_(i, node.items[i], visitor, path);
					if (typeof ci === "number") i = ci - 1;
					else if (ci === BREAK) return BREAK;
					else if (ci === REMOVE) {
						node.items.splice(i, 1);
						i -= 1;
					}
				}
			} else if (identity.isPair(node)) {
				path = Object.freeze(path.concat(node));
				const ck = visit_("key", node.key, visitor, path);
				if (ck === BREAK) return BREAK;
				else if (ck === REMOVE) node.key = null;
				const cv = visit_("value", node.value, visitor, path);
				if (cv === BREAK) return BREAK;
				else if (cv === REMOVE) node.value = null;
			}
		}
		return ctrl;
	}
	/**
	* Apply an async visitor to an AST node or document.
	*
	* Walks through the tree (depth-first) starting from `node`, calling a
	* `visitor` function with three arguments:
	*   - `key`: For sequence values and map `Pair`, the node's index in the
	*     collection. Within a `Pair`, `'key'` or `'value'`, correspondingly.
	*     `null` for the root node.
	*   - `node`: The current node.
	*   - `path`: The ancestry of the current node.
	*
	* The return value of the visitor may be used to control the traversal:
	*   - `Promise`: Must resolve to one of the following values
	*   - `undefined` (default): Do nothing and continue
	*   - `visit.SKIP`: Do not visit the children of this node, continue with next
	*     sibling
	*   - `visit.BREAK`: Terminate traversal completely
	*   - `visit.REMOVE`: Remove the current node, then continue with the next one
	*   - `Node`: Replace the current node, then continue by visiting it
	*   - `number`: While iterating the items of a sequence or map, set the index
	*     of the next step. This is useful especially if the index of the current
	*     node has changed.
	*
	* If `visitor` is a single function, it will be called with all values
	* encountered in the tree, including e.g. `null` values. Alternatively,
	* separate visitor functions may be defined for each `Map`, `Pair`, `Seq`,
	* `Alias` and `Scalar` node. To define the same visitor function for more than
	* one node type, use the `Collection` (map and seq), `Value` (map, seq & scalar)
	* and `Node` (alias, map, seq & scalar) targets. Of all these, only the most
	* specific defined one will be used for each node.
	*/
	async function visitAsync(node, visitor) {
		const visitor_ = initVisitor(visitor);
		if (identity.isDocument(node)) {
			if (await visitAsync_(null, node.contents, visitor_, Object.freeze([node])) === REMOVE) node.contents = null;
		} else await visitAsync_(null, node, visitor_, Object.freeze([]));
	}
	/** Terminate visit traversal completely */
	visitAsync.BREAK = BREAK;
	/** Do not visit the children of the current node */
	visitAsync.SKIP = SKIP;
	/** Remove the current node */
	visitAsync.REMOVE = REMOVE;
	async function visitAsync_(key, node, visitor, path) {
		const ctrl = await callVisitor(key, node, visitor, path);
		if (identity.isNode(ctrl) || identity.isPair(ctrl)) {
			replaceNode(key, path, ctrl);
			return visitAsync_(key, ctrl, visitor, path);
		}
		if (typeof ctrl !== "symbol") {
			if (identity.isCollection(node)) {
				path = Object.freeze(path.concat(node));
				for (let i = 0; i < node.items.length; ++i) {
					const ci = await visitAsync_(i, node.items[i], visitor, path);
					if (typeof ci === "number") i = ci - 1;
					else if (ci === BREAK) return BREAK;
					else if (ci === REMOVE) {
						node.items.splice(i, 1);
						i -= 1;
					}
				}
			} else if (identity.isPair(node)) {
				path = Object.freeze(path.concat(node));
				const ck = await visitAsync_("key", node.key, visitor, path);
				if (ck === BREAK) return BREAK;
				else if (ck === REMOVE) node.key = null;
				const cv = await visitAsync_("value", node.value, visitor, path);
				if (cv === BREAK) return BREAK;
				else if (cv === REMOVE) node.value = null;
			}
		}
		return ctrl;
	}
	function initVisitor(visitor) {
		if (typeof visitor === "object" && (visitor.Collection || visitor.Node || visitor.Value)) return Object.assign({
			Alias: visitor.Node,
			Map: visitor.Node,
			Scalar: visitor.Node,
			Seq: visitor.Node
		}, visitor.Value && {
			Map: visitor.Value,
			Scalar: visitor.Value,
			Seq: visitor.Value
		}, visitor.Collection && {
			Map: visitor.Collection,
			Seq: visitor.Collection
		}, visitor);
		return visitor;
	}
	function callVisitor(key, node, visitor, path) {
		if (typeof visitor === "function") return visitor(key, node, path);
		if (identity.isMap(node)) return visitor.Map?.(key, node, path);
		if (identity.isSeq(node)) return visitor.Seq?.(key, node, path);
		if (identity.isPair(node)) return visitor.Pair?.(key, node, path);
		if (identity.isScalar(node)) return visitor.Scalar?.(key, node, path);
		if (identity.isAlias(node)) return visitor.Alias?.(key, node, path);
	}
	function replaceNode(key, path, node) {
		const parent = path[path.length - 1];
		if (identity.isCollection(parent)) parent.items[key] = node;
		else if (identity.isPair(parent)) {
			if (key === "key") parent.key = node;
			else parent.value = node;
		} else if (identity.isDocument(parent)) parent.contents = node;
		else {
			const pt = identity.isAlias(parent) ? "alias" : "scalar";
			throw new Error(`Cannot replace node with ${pt} parent`);
		}
	}
	exports.visit = visit;
	exports.visitAsync = visitAsync;
}));
// node_modules/yaml/dist/doc/directives.js
var require_directives = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var visit = require_visit();
	const escapeChars = {
		"!": "%21",
		",": "%2C",
		"[": "%5B",
		"]": "%5D",
		"{": "%7B",
		"}": "%7D"
	};
	const escapeTagName = (tn) => tn.replace(/[!,[\]{}]/g, (ch) => escapeChars[ch]);
	var Directives = class Directives {
		constructor(yaml, tags) {
			/**
			* The directives-end/doc-start marker `---`. If `null`, a marker may still be
			* included in the document's stringified representation.
			*/
			this.docStart = null;
			/** The doc-end marker `...`.  */
			this.docEnd = false;
			this.yaml = Object.assign({}, Directives.defaultYaml, yaml);
			this.tags = Object.assign({}, Directives.defaultTags, tags);
		}
		clone() {
			const copy = new Directives(this.yaml, this.tags);
			copy.docStart = this.docStart;
			return copy;
		}
		/**
		* During parsing, get a Directives instance for the current document and
		* update the stream state according to the current version's spec.
		*/
		atDocument() {
			const res = new Directives(this.yaml, this.tags);
			switch (this.yaml.version) {
				case "1.1":
					this.atNextDocument = true;
					break;
				case "1.2":
					this.atNextDocument = false;
					this.yaml = {
						explicit: Directives.defaultYaml.explicit,
						version: "1.2"
					};
					this.tags = Object.assign({}, Directives.defaultTags);
			}
			return res;
		}
		/**
		* @param onError - May be called even if the action was successful
		* @returns `true` on success
		*/
		add(line, onError) {
			if (this.atNextDocument) {
				this.yaml = {
					explicit: Directives.defaultYaml.explicit,
					version: "1.1"
				};
				this.tags = Object.assign({}, Directives.defaultTags);
				this.atNextDocument = false;
			}
			const parts = line.trim().split(/[ \t]+/);
			const name = parts.shift();
			switch (name) {
				case "%TAG": {
					if (parts.length !== 2) {
						onError(0, "%TAG directive should contain exactly two parts");
						if (parts.length < 2) return false;
					}
					const [handle, prefix] = parts;
					this.tags[handle] = prefix;
					return true;
				}
				case "%YAML": {
					this.yaml.explicit = true;
					if (parts.length !== 1) {
						onError(0, "%YAML directive should contain exactly one part");
						return false;
					}
					const [version] = parts;
					if (version === "1.1" || version === "1.2") {
						this.yaml.version = version;
						return true;
					} else {
						const isValid = /^\d+\.\d+$/.test(version);
						onError(6, `Unsupported YAML version ${version}`, isValid);
						return false;
					}
				}
				default:
					onError(0, `Unknown directive ${name}`, true);
					return false;
			}
		}
		/**
		* Resolves a tag, matching handles to those defined in %TAG directives.
		*
		* @returns Resolved tag, which may also be the non-specific tag `'!'` or a
		*   `'!local'` tag, or `null` if unresolvable.
		*/
		tagName(source, onError) {
			if (source === "!") return "!";
			if (source[0] !== "!") {
				onError(`Not a valid tag: ${source}`);
				return null;
			}
			if (source[1] === "<") {
				const verbatim = source.slice(2, -1);
				if (verbatim === "!" || verbatim === "!!") {
					onError(`Verbatim tags aren't resolved, so ${source} is invalid.`);
					return null;
				}
				if (source[source.length - 1] !== ">") onError("Verbatim tags must end with a >");
				return verbatim;
			}
			const [, handle, suffix] = source.match(/^(.*!)([^!]*)$/s);
			if (!suffix) onError(`The ${source} tag has no suffix`);
			const prefix = this.tags[handle];
			if (prefix) try {
				return prefix + decodeURIComponent(suffix);
			} catch (error) {
				onError(String(error));
				return null;
			}
			if (handle === "!") return source;
			onError(`Could not resolve tag: ${source}`);
			return null;
		}
		/**
		* Given a fully resolved tag, returns its printable string form,
		* taking into account current tag prefixes and defaults.
		*/
		tagString(tag) {
			for (const [handle, prefix] of Object.entries(this.tags)) if (tag.startsWith(prefix)) return handle + escapeTagName(tag.substring(prefix.length));
			return tag[0] === "!" ? tag : `!<${tag}>`;
		}
		toString(doc) {
			const lines = this.yaml.explicit ? [`%YAML ${this.yaml.version || "1.2"}`] : [];
			const tagEntries = Object.entries(this.tags);
			let tagNames;
			if (doc && tagEntries.length > 0 && identity.isNode(doc.contents)) {
				const tags = {};
				visit.visit(doc.contents, (_key, node) => {
					if (identity.isNode(node) && node.tag) tags[node.tag] = true;
				});
				tagNames = Object.keys(tags);
			} else tagNames = [];
			for (const [handle, prefix] of tagEntries) {
				if (handle === "!!" && prefix === "tag:yaml.org,2002:") continue;
				if (!doc || tagNames.some((tn) => tn.startsWith(prefix))) lines.push(`%TAG ${handle} ${prefix}`);
			}
			return lines.join("\n");
		}
	};
	Directives.defaultYaml = {
		explicit: false,
		version: "1.2"
	};
	Directives.defaultTags = { "!!": "tag:yaml.org,2002:" };
	exports.Directives = Directives;
}));
// node_modules/yaml/dist/doc/anchors.js
var require_anchors = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var visit = require_visit();
	/**
	* Verify that the input string is a valid anchor.
	*
	* Will throw on errors.
	*/
	function anchorIsValid(anchor) {
		if (/[\x00-\x19\s,[\]{}]/.test(anchor)) {
			const msg = `Anchor must not contain whitespace or control characters: ${JSON.stringify(anchor)}`;
			throw new Error(msg);
		}
		return true;
	}
	function anchorNames(root) {
		const anchors = /* @__PURE__ */ new Set();
		visit.visit(root, { Value(_key, node) {
			if (node.anchor) anchors.add(node.anchor);
		} });
		return anchors;
	}
	/** Find a new anchor name with the given `prefix` and a one-indexed suffix. */
	function findNewAnchor(prefix, exclude) {
		for (let i = 1;; ++i) {
			const name = `${prefix}${i}`;
			if (!exclude.has(name)) return name;
		}
	}
	function createNodeAnchors(doc, prefix) {
		const aliasObjects = [];
		const sourceObjects = /* @__PURE__ */ new Map();
		let prevAnchors = null;
		return {
			onAnchor: (source) => {
				aliasObjects.push(source);
				prevAnchors ?? (prevAnchors = anchorNames(doc));
				const anchor = findNewAnchor(prefix, prevAnchors);
				prevAnchors.add(anchor);
				return anchor;
			},
			/**
			* With circular references, the source node is only resolved after all
			* of its child nodes are. This is why anchors are set only after all of
			* the nodes have been created.
			*/
			setAnchors: () => {
				for (const source of aliasObjects) {
					const ref = sourceObjects.get(source);
					if (typeof ref === "object" && ref.anchor && (identity.isScalar(ref.node) || identity.isCollection(ref.node))) ref.node.anchor = ref.anchor;
					else {
						const error = /* @__PURE__ */ new Error("Failed to resolve repeated object (this should not happen)");
						error.source = source;
						throw error;
					}
				}
			},
			sourceObjects
		};
	}
	exports.anchorIsValid = anchorIsValid;
	exports.anchorNames = anchorNames;
	exports.createNodeAnchors = createNodeAnchors;
	exports.findNewAnchor = findNewAnchor;
}));
// node_modules/yaml/dist/doc/applyReviver.js
var require_applyReviver = /* @__PURE__ */ __commonJSMin(((exports) => {
	/**
	* Applies the JSON.parse reviver algorithm as defined in the ECMA-262 spec,
	* in section 24.5.1.1 "Runtime Semantics: InternalizeJSONProperty" of the
	* 2021 edition: https://tc39.es/ecma262/#sec-json.parse
	*
	* Includes extensions for handling Map and Set objects.
	*/
	function applyReviver(reviver, obj, key, val) {
		if (val && typeof val === "object") {
			if (Array.isArray(val)) for (let i = 0, len = val.length; i < len; ++i) {
				const v0 = val[i];
				const v1 = applyReviver(reviver, val, String(i), v0);
				if (v1 === void 0) delete val[i];
				else if (v1 !== v0) val[i] = v1;
			}
			else if (val instanceof Map) for (const k of Array.from(val.keys())) {
				const v0 = val.get(k);
				const v1 = applyReviver(reviver, val, k, v0);
				if (v1 === void 0) val.delete(k);
				else if (v1 !== v0) val.set(k, v1);
			}
			else if (val instanceof Set) for (const v0 of Array.from(val)) {
				const v1 = applyReviver(reviver, val, v0, v0);
				if (v1 === void 0) val.delete(v0);
				else if (v1 !== v0) {
					val.delete(v0);
					val.add(v1);
				}
			}
			else for (const [k, v0] of Object.entries(val)) {
				const v1 = applyReviver(reviver, val, k, v0);
				if (v1 === void 0) delete val[k];
				else if (v1 !== v0) val[k] = v1;
			}
		}
		return reviver.call(obj, key, val);
	}
	exports.applyReviver = applyReviver;
}));
// node_modules/yaml/dist/nodes/toJS.js
var require_toJS = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	/**
	* Recursively convert any node or its contents to native JavaScript
	*
	* @param value - The input value
	* @param arg - If `value` defines a `toJSON()` method, use this
	*   as its first argument
	* @param ctx - Conversion context, originally set in Document#toJS(). If
	*   `{ keep: true }` is not set, output should be suitable for JSON
	*   stringification.
	*/
	function toJS(value, arg, ctx) {
		if (Array.isArray(value)) return value.map((v, i) => toJS(v, String(i), ctx));
		if (value && typeof value.toJSON === "function") {
			if (!ctx || !identity.hasAnchor(value)) return value.toJSON(arg, ctx);
			const data = {
				aliasCount: 0,
				count: 1,
				res: void 0
			};
			ctx.anchors.set(value, data);
			ctx.onCreate = (res) => {
				data.res = res;
				delete ctx.onCreate;
			};
			const res = value.toJSON(arg, ctx);
			if (ctx.onCreate) ctx.onCreate(res);
			return res;
		}
		if (typeof value === "bigint" && !ctx?.keep) return Number(value);
		return value;
	}
	exports.toJS = toJS;
}));
// node_modules/yaml/dist/nodes/Node.js
var require_Node = /* @__PURE__ */ __commonJSMin(((exports) => {
	var applyReviver = require_applyReviver();
	var identity = require_identity();
	var toJS = require_toJS();
	var NodeBase = class {
		constructor(type) {
			Object.defineProperty(this, identity.NODE_TYPE, { value: type });
		}
		/** Create a copy of this node.  */
		clone() {
			const copy = Object.create(Object.getPrototypeOf(this), Object.getOwnPropertyDescriptors(this));
			if (this.range) copy.range = this.range.slice();
			return copy;
		}
		/** A plain JavaScript representation of this node. */
		toJS(doc, { mapAsMap, maxAliasCount, onAnchor, reviver } = {}) {
			if (!identity.isDocument(doc)) throw new TypeError("A document argument is required");
			const ctx = {
				anchors: /* @__PURE__ */ new Map(),
				doc,
				keep: true,
				mapAsMap: mapAsMap === true,
				mapKeyWarned: false,
				maxAliasCount: typeof maxAliasCount === "number" ? maxAliasCount : 100
			};
			const res = toJS.toJS(this, "", ctx);
			if (typeof onAnchor === "function") for (const { count, res } of ctx.anchors.values()) onAnchor(res, count);
			return typeof reviver === "function" ? applyReviver.applyReviver(reviver, { "": res }, "", res) : res;
		}
	};
	exports.NodeBase = NodeBase;
}));
// node_modules/yaml/dist/nodes/Alias.js
var require_Alias = /* @__PURE__ */ __commonJSMin(((exports) => {
	var anchors = require_anchors();
	var visit = require_visit();
	var identity = require_identity();
	var Node = require_Node();
	var toJS = require_toJS();
	var Alias = class extends Node.NodeBase {
		constructor(source) {
			super(identity.ALIAS);
			this.source = source;
			Object.defineProperty(this, "tag", { set() {
				throw new Error("Alias nodes cannot have tags");
			} });
		}
		/**
		* Resolve the value of this alias within `doc`, finding the last
		* instance of the `source` anchor before this node.
		*/
		resolve(doc, ctx) {
			if (ctx?.maxAliasCount === 0) throw new ReferenceError("Alias resolution is disabled");
			let nodes;
			if (ctx?.aliasResolveCache) nodes = ctx.aliasResolveCache;
			else {
				nodes = [];
				visit.visit(doc, { Node: (_key, node) => {
					if (identity.isAlias(node) || identity.hasAnchor(node)) nodes.push(node);
				} });
				if (ctx) ctx.aliasResolveCache = nodes;
			}
			let found = void 0;
			for (const node of nodes) {
				if (node === this) break;
				if (node.anchor === this.source) found = node;
			}
			if (found && ctx) {
				const { anchors, doc, maxAliasCount } = ctx;
				let data = anchors.get(found);
				if (!data) {
					toJS.toJS(found, null, ctx);
					data = anchors.get(found);
				}
				/* istanbul ignore if */
				if (data?.res === void 0) throw new ReferenceError("This should not happen: Alias anchor was not resolved?");
				if (maxAliasCount >= 0) {
					data.count += 1;
					if (data.aliasCount === 0) data.aliasCount = getAliasCount(doc, found, anchors);
					if (data.count * data.aliasCount > maxAliasCount) throw new ReferenceError("Excessive alias count indicates a resource exhaustion attack");
				}
			}
			return found;
		}
		toJSON(_arg, ctx) {
			if (!ctx) return { source: this.source };
			const source = this.resolve(ctx.doc, ctx);
			if (!source) {
				const msg = `Unresolved alias (the anchor must be set before the alias): ${this.source}`;
				throw new ReferenceError(msg);
			}
			return ctx.anchors.get(source).res;
		}
		toString(ctx, _onComment, _onChompKeep) {
			const src = `*${this.source}`;
			if (ctx) {
				anchors.anchorIsValid(this.source);
				if (ctx.options.verifyAliasOrder && !ctx.anchors.has(this.source)) {
					const msg = `Unresolved alias (the anchor must be set before the alias): ${this.source}`;
					throw new Error(msg);
				}
				if (ctx.implicitKey) return `${src} `;
			}
			return src;
		}
	};
	function getAliasCount(doc, node, anchors) {
		if (identity.isAlias(node)) {
			const source = node.resolve(doc);
			const anchor = anchors && source && anchors.get(source);
			return anchor ? anchor.count * anchor.aliasCount : 0;
		} else if (identity.isCollection(node)) {
			let count = 0;
			for (const item of node.items) {
				const c = getAliasCount(doc, item, anchors);
				if (c > count) count = c;
			}
			return count;
		} else if (identity.isPair(node)) {
			const kc = getAliasCount(doc, node.key, anchors);
			const vc = getAliasCount(doc, node.value, anchors);
			return Math.max(kc, vc);
		}
		return 1;
	}
	exports.Alias = Alias;
}));
// node_modules/yaml/dist/nodes/Scalar.js
var require_Scalar = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var Node = require_Node();
	var toJS = require_toJS();
	const isScalarValue = (value) => !value || typeof value !== "function" && typeof value !== "object";
	var Scalar = class extends Node.NodeBase {
		constructor(value) {
			super(identity.SCALAR);
			this.value = value;
		}
		toJSON(arg, ctx) {
			return ctx?.keep ? this.value : toJS.toJS(this.value, arg, ctx);
		}
		toString() {
			return String(this.value);
		}
	};
	Scalar.BLOCK_FOLDED = "BLOCK_FOLDED";
	Scalar.BLOCK_LITERAL = "BLOCK_LITERAL";
	Scalar.PLAIN = "PLAIN";
	Scalar.QUOTE_DOUBLE = "QUOTE_DOUBLE";
	Scalar.QUOTE_SINGLE = "QUOTE_SINGLE";
	exports.Scalar = Scalar;
	exports.isScalarValue = isScalarValue;
}));
// node_modules/yaml/dist/doc/createNode.js
var require_createNode = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Alias = require_Alias();
	var identity = require_identity();
	var Scalar = require_Scalar();
	const defaultTagPrefix = "tag:yaml.org,2002:";
	function findTagObject(value, tagName, tags) {
		if (tagName) {
			const match = tags.filter((t) => t.tag === tagName);
			const tagObj = match.find((t) => !t.format) ?? match[0];
			if (!tagObj) throw new Error(`Tag ${tagName} not found`);
			return tagObj;
		}
		return tags.find((t) => t.identify?.(value) && !t.format);
	}
	function createNode(value, tagName, ctx) {
		if (identity.isDocument(value)) value = value.contents;
		if (identity.isNode(value)) return value;
		if (identity.isPair(value)) {
			const map = ctx.schema[identity.MAP].createNode?.(ctx.schema, null, ctx);
			map.items.push(value);
			return map;
		}
		if (value instanceof String || value instanceof Number || value instanceof Boolean || typeof BigInt !== "undefined" && value instanceof BigInt) value = value.valueOf();
		const { aliasDuplicateObjects, onAnchor, onTagObj, schema, sourceObjects } = ctx;
		let ref = void 0;
		if (aliasDuplicateObjects && value && typeof value === "object") {
			ref = sourceObjects.get(value);
			if (ref) {
				ref.anchor ?? (ref.anchor = onAnchor(value));
				return new Alias.Alias(ref.anchor);
			} else {
				ref = {
					anchor: null,
					node: null
				};
				sourceObjects.set(value, ref);
			}
		}
		if (tagName?.startsWith("!!")) tagName = defaultTagPrefix + tagName.slice(2);
		let tagObj = findTagObject(value, tagName, schema.tags);
		if (!tagObj) {
			if (value && typeof value.toJSON === "function") value = value.toJSON();
			if (!value || typeof value !== "object") {
				const node = new Scalar.Scalar(value);
				if (ref) ref.node = node;
				return node;
			}
			tagObj = value instanceof Map ? schema[identity.MAP] : Symbol.iterator in Object(value) ? schema[identity.SEQ] : schema[identity.MAP];
		}
		if (onTagObj) {
			onTagObj(tagObj);
			delete ctx.onTagObj;
		}
		const node = tagObj?.createNode ? tagObj.createNode(ctx.schema, value, ctx) : typeof tagObj?.nodeClass?.from === "function" ? tagObj.nodeClass.from(ctx.schema, value, ctx) : new Scalar.Scalar(value);
		if (tagName) node.tag = tagName;
		else if (!tagObj.default) node.tag = tagObj.tag;
		if (ref) ref.node = node;
		return node;
	}
	exports.createNode = createNode;
}));
// node_modules/yaml/dist/nodes/Collection.js
var require_Collection = /* @__PURE__ */ __commonJSMin(((exports) => {
	var createNode = require_createNode();
	var identity = require_identity();
	var Node = require_Node();
	function collectionFromPath(schema, path, value) {
		let v = value;
		for (let i = path.length - 1; i >= 0; --i) {
			const k = path[i];
			if (typeof k === "number" && Number.isInteger(k) && k >= 0) {
				const a = [];
				a[k] = v;
				v = a;
			} else v = /* @__PURE__ */ new Map([[k, v]]);
		}
		return createNode.createNode(v, void 0, {
			aliasDuplicateObjects: false,
			keepUndefined: false,
			onAnchor: () => {
				throw new Error("This should not happen, please report a bug.");
			},
			schema,
			sourceObjects: /* @__PURE__ */ new Map()
		});
	}
	const isEmptyPath = (path) => path == null || typeof path === "object" && !!path[Symbol.iterator]().next().done;
	var Collection = class extends Node.NodeBase {
		constructor(type, schema) {
			super(type);
			Object.defineProperty(this, "schema", {
				value: schema,
				configurable: true,
				enumerable: false,
				writable: true
			});
		}
		/**
		* Create a copy of this collection.
		*
		* @param schema - If defined, overwrites the original's schema
		*/
		clone(schema) {
			const copy = Object.create(Object.getPrototypeOf(this), Object.getOwnPropertyDescriptors(this));
			if (schema) copy.schema = schema;
			copy.items = copy.items.map((it) => identity.isNode(it) || identity.isPair(it) ? it.clone(schema) : it);
			if (this.range) copy.range = this.range.slice();
			return copy;
		}
		/**
		* Adds a value to the collection. For `!!map` and `!!omap` the value must
		* be a Pair instance or a `{ key, value }` object, which may not have a key
		* that already exists in the map.
		*/
		addIn(path, value) {
			if (isEmptyPath(path)) this.add(value);
			else {
				const [key, ...rest] = path;
				const node = this.get(key, true);
				if (identity.isCollection(node)) node.addIn(rest, value);
				else if (node === void 0 && this.schema) this.set(key, collectionFromPath(this.schema, rest, value));
				else throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
			}
		}
		/**
		* Removes a value from the collection.
		* @returns `true` if the item was found and removed.
		*/
		deleteIn(path) {
			const [key, ...rest] = path;
			if (rest.length === 0) return this.delete(key);
			const node = this.get(key, true);
			if (identity.isCollection(node)) return node.deleteIn(rest);
			else throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
		}
		/**
		* Returns item at `key`, or `undefined` if not found. By default unwraps
		* scalar values from their surrounding node; to disable set `keepScalar` to
		* `true` (collections are always returned intact).
		*/
		getIn(path, keepScalar) {
			const [key, ...rest] = path;
			const node = this.get(key, true);
			if (rest.length === 0) return !keepScalar && identity.isScalar(node) ? node.value : node;
			else return identity.isCollection(node) ? node.getIn(rest, keepScalar) : void 0;
		}
		hasAllNullValues(allowScalar) {
			return this.items.every((node) => {
				if (!identity.isPair(node)) return false;
				const n = node.value;
				return n == null || allowScalar && identity.isScalar(n) && n.value == null && !n.commentBefore && !n.comment && !n.tag;
			});
		}
		/**
		* Checks if the collection includes a value with the key `key`.
		*/
		hasIn(path) {
			const [key, ...rest] = path;
			if (rest.length === 0) return this.has(key);
			const node = this.get(key, true);
			return identity.isCollection(node) ? node.hasIn(rest) : false;
		}
		/**
		* Sets a value in this collection. For `!!set`, `value` needs to be a
		* boolean to add/remove the item from the set.
		*/
		setIn(path, value) {
			const [key, ...rest] = path;
			if (rest.length === 0) this.set(key, value);
			else {
				const node = this.get(key, true);
				if (identity.isCollection(node)) node.setIn(rest, value);
				else if (node === void 0 && this.schema) this.set(key, collectionFromPath(this.schema, rest, value));
				else throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
			}
		}
	};
	exports.Collection = Collection;
	exports.collectionFromPath = collectionFromPath;
	exports.isEmptyPath = isEmptyPath;
}));
// node_modules/yaml/dist/stringify/stringifyComment.js
var require_stringifyComment = /* @__PURE__ */ __commonJSMin(((exports) => {
	/**
	* Stringifies a comment.
	*
	* Empty comment lines are left empty,
	* lines consisting of a single space are replaced by `#`,
	* and all other lines are prefixed with a `#`.
	*/
	const stringifyComment = (str) => str.replace(/^(?!$)(?: $)?/gm, "#");
	function indentComment(comment, indent) {
		if (/^\n+$/.test(comment)) return comment.substring(1);
		return indent ? comment.replace(/^(?! *$)/gm, indent) : comment;
	}
	const lineComment = (str, indent, comment) => str.endsWith("\n") ? indentComment(comment, indent) : comment.includes("\n") ? "\n" + indentComment(comment, indent) : (str.endsWith(" ") ? "" : " ") + comment;
	exports.indentComment = indentComment;
	exports.lineComment = lineComment;
	exports.stringifyComment = stringifyComment;
}));
// node_modules/yaml/dist/stringify/foldFlowLines.js
var require_foldFlowLines = /* @__PURE__ */ __commonJSMin(((exports) => {
	const FOLD_FLOW = "flow";
	const FOLD_BLOCK = "block";
	const FOLD_QUOTED = "quoted";
	/**
	* Tries to keep input at up to `lineWidth` characters, splitting only on spaces
	* not followed by newlines or spaces unless `mode` is `'quoted'`. Lines are
	* terminated with `\n` and started with `indent`.
	*/
	function foldFlowLines(text, indent, mode = "flow", { indentAtStart, lineWidth = 80, minContentWidth = 20, onFold, onOverflow } = {}) {
		if (!lineWidth || lineWidth < 0) return text;
		if (lineWidth < minContentWidth) minContentWidth = 0;
		const endStep = Math.max(1 + minContentWidth, 1 + lineWidth - indent.length);
		if (text.length <= endStep) return text;
		const folds = [];
		const escapedFolds = {};
		let end = lineWidth - indent.length;
		if (typeof indentAtStart === "number") {
			if (indentAtStart > lineWidth - Math.max(2, minContentWidth)) folds.push(0);
			else end = lineWidth - indentAtStart;
		}
		let split = void 0;
		let prev = void 0;
		let overflow = false;
		let i = -1;
		let escStart = -1;
		let escEnd = -1;
		if (mode === FOLD_BLOCK) {
			i = consumeMoreIndentedLines(text, i, indent.length);
			if (i !== -1) end = i + endStep;
		}
		for (let ch; ch = text[i += 1];) {
			if (mode === FOLD_QUOTED && ch === "\\") {
				escStart = i;
				switch (text[i + 1]) {
					case "x":
						i += 3;
						break;
					case "u":
						i += 5;
						break;
					case "U":
						i += 9;
						break;
					default: i += 1;
				}
				escEnd = i;
			}
			if (ch === "\n") {
				if (mode === FOLD_BLOCK) i = consumeMoreIndentedLines(text, i, indent.length);
				end = i + indent.length + endStep;
				split = void 0;
			} else {
				if (ch === " " && prev && prev !== " " && prev !== "\n" && prev !== "	") {
					const next = text[i + 1];
					if (next && next !== " " && next !== "\n" && next !== "	") split = i;
				}
				if (i >= end) {
					if (split) {
						folds.push(split);
						end = split + endStep;
						split = void 0;
					} else if (mode === FOLD_QUOTED) {
						while (prev === " " || prev === "	") {
							prev = ch;
							ch = text[i += 1];
							overflow = true;
						}
						const j = i > escEnd + 1 ? i - 2 : escStart - 1;
						if (escapedFolds[j]) return text;
						folds.push(j);
						escapedFolds[j] = true;
						end = j + endStep;
						split = void 0;
					} else overflow = true;
				}
			}
			prev = ch;
		}
		if (overflow && onOverflow) onOverflow();
		if (folds.length === 0) return text;
		if (onFold) onFold();
		let res = text.slice(0, folds[0]);
		for (let i = 0; i < folds.length; ++i) {
			const fold = folds[i];
			const end = folds[i + 1] || text.length;
			if (fold === 0) res = `\n${indent}${text.slice(0, end)}`;
			else {
				if (mode === FOLD_QUOTED && escapedFolds[fold]) res += `${text[fold]}\\`;
				res += `\n${indent}${text.slice(fold + 1, end)}`;
			}
		}
		return res;
	}
	/**
	* Presumes `i + 1` is at the start of a line
	* @returns index of last newline in more-indented block
	*/
	function consumeMoreIndentedLines(text, i, indent) {
		let end = i;
		let start = i + 1;
		let ch = text[start];
		while (ch === " " || ch === "	") if (i < start + indent) ch = text[++i];
		else {
			do
				ch = text[++i];
			while (ch && ch !== "\n");
			end = i;
			start = i + 1;
			ch = text[start];
		}
		return end;
	}
	exports.FOLD_BLOCK = FOLD_BLOCK;
	exports.FOLD_FLOW = FOLD_FLOW;
	exports.FOLD_QUOTED = FOLD_QUOTED;
	exports.foldFlowLines = foldFlowLines;
}));
// node_modules/yaml/dist/stringify/stringifyString.js
var require_stringifyString = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Scalar = require_Scalar();
	var foldFlowLines = require_foldFlowLines();
	const getFoldOptions = (ctx, isBlock) => ({
		indentAtStart: isBlock ? ctx.indent.length : ctx.indentAtStart,
		lineWidth: ctx.options.lineWidth,
		minContentWidth: ctx.options.minContentWidth
	});
	const containsDocumentMarker = (str) => /^(%|---|\.\.\.)/m.test(str);
	function lineLengthOverLimit(str, lineWidth, indentLength) {
		if (!lineWidth || lineWidth < 0) return false;
		const limit = lineWidth - indentLength;
		const strLen = str.length;
		if (strLen <= limit) return false;
		for (let i = 0, start = 0; i < strLen; ++i) if (str[i] === "\n") {
			if (i - start > limit) return true;
			start = i + 1;
			if (strLen - start <= limit) return false;
		}
		return true;
	}
	function doubleQuotedString(value, ctx) {
		const json = JSON.stringify(value);
		if (ctx.options.doubleQuotedAsJSON) return json;
		const { implicitKey } = ctx;
		const minMultiLineLength = ctx.options.doubleQuotedMinMultiLineLength;
		const indent = ctx.indent || (containsDocumentMarker(value) ? "  " : "");
		let str = "";
		let start = 0;
		for (let i = 0, ch = json[i]; ch; ch = json[++i]) {
			if (ch === " " && json[i + 1] === "\\" && json[i + 2] === "n") {
				str += json.slice(start, i) + "\\ ";
				i += 1;
				start = i;
				ch = "\\";
			}
			if (ch === "\\") switch (json[i + 1]) {
				case "u":
					{
						str += json.slice(start, i);
						const code = json.substr(i + 2, 4);
						switch (code) {
							case "0000":
								str += "\\0";
								break;
							case "0007":
								str += "\\a";
								break;
							case "000b":
								str += "\\v";
								break;
							case "001b":
								str += "\\e";
								break;
							case "0085":
								str += "\\N";
								break;
							case "00a0":
								str += "\\_";
								break;
							case "2028":
								str += "\\L";
								break;
							case "2029":
								str += "\\P";
								break;
							default: if (code.substr(0, 2) === "00") str += "\\x" + code.substr(2);
							else str += json.substr(i, 6);
						}
						i += 5;
						start = i + 1;
					}
					break;
				case "n":
					if (implicitKey || json[i + 2] === "\"" || json.length < minMultiLineLength) i += 1;
					else {
						str += json.slice(start, i) + "\n\n";
						while (json[i + 2] === "\\" && json[i + 3] === "n" && json[i + 4] !== "\"") {
							str += "\n";
							i += 2;
						}
						str += indent;
						if (json[i + 2] === " ") str += "\\";
						i += 1;
						start = i + 1;
					}
					break;
				default: i += 1;
			}
		}
		str = start ? str + json.slice(start) : json;
		return implicitKey ? str : foldFlowLines.foldFlowLines(str, indent, foldFlowLines.FOLD_QUOTED, getFoldOptions(ctx, false));
	}
	function singleQuotedString(value, ctx) {
		if (ctx.options.singleQuote === false || ctx.implicitKey && value.includes("\n") || /[ \t]\n|\n[ \t]/.test(value)) return doubleQuotedString(value, ctx);
		const indent = ctx.indent || (containsDocumentMarker(value) ? "  " : "");
		const res = "'" + value.replace(/'/g, "''").replace(/\n+/g, `$&\n${indent}`) + "'";
		return ctx.implicitKey ? res : foldFlowLines.foldFlowLines(res, indent, foldFlowLines.FOLD_FLOW, getFoldOptions(ctx, false));
	}
	function quotedString(value, ctx) {
		const { singleQuote } = ctx.options;
		let qs;
		if (singleQuote === false) qs = doubleQuotedString;
		else {
			const hasDouble = value.includes("\"");
			const hasSingle = value.includes("'");
			if (hasDouble && !hasSingle) qs = singleQuotedString;
			else if (hasSingle && !hasDouble) qs = doubleQuotedString;
			else qs = singleQuote ? singleQuotedString : doubleQuotedString;
		}
		return qs(value, ctx);
	}
	let blockEndNewlines;
	try {
		blockEndNewlines = new RegExp("(^|(?<!\n))\n+(?!\n|$)", "g");
	} catch {
		blockEndNewlines = /\n+(?!\n|$)/g;
	}
	function blockString({ comment, type, value }, ctx, onComment, onChompKeep) {
		const { blockQuote, commentString, lineWidth } = ctx.options;
		if (!blockQuote || /\n[\t ]+$/.test(value)) return quotedString(value, ctx);
		const indent = ctx.indent || (ctx.forceBlockIndent || containsDocumentMarker(value) ? "  " : "");
		const literal = blockQuote === "literal" ? true : blockQuote === "folded" || type === Scalar.Scalar.BLOCK_FOLDED ? false : type === Scalar.Scalar.BLOCK_LITERAL ? true : !lineLengthOverLimit(value, lineWidth, indent.length);
		if (!value) return literal ? "|\n" : ">\n";
		let chomp;
		let endStart;
		for (endStart = value.length; endStart > 0; --endStart) {
			const ch = value[endStart - 1];
			if (ch !== "\n" && ch !== "	" && ch !== " ") break;
		}
		let end = value.substring(endStart);
		const endNlPos = end.indexOf("\n");
		if (endNlPos === -1) chomp = "-";
		else if (value === end || endNlPos !== end.length - 1) {
			chomp = "+";
			if (onChompKeep) onChompKeep();
		} else chomp = "";
		if (end) {
			value = value.slice(0, -end.length);
			if (end[end.length - 1] === "\n") end = end.slice(0, -1);
			end = end.replace(blockEndNewlines, `$&${indent}`);
		}
		let startWithSpace = false;
		let startEnd;
		let startNlPos = -1;
		for (startEnd = 0; startEnd < value.length; ++startEnd) {
			const ch = value[startEnd];
			if (ch === " ") startWithSpace = true;
			else if (ch === "\n") startNlPos = startEnd;
			else break;
		}
		let start = value.substring(0, startNlPos < startEnd ? startNlPos + 1 : startEnd);
		if (start) {
			value = value.substring(start.length);
			start = start.replace(/\n+/g, `$&${indent}`);
		}
		let header = (startWithSpace ? indent ? "2" : "1" : "") + chomp;
		if (comment) {
			header += " " + commentString(comment.replace(/ ?[\r\n]+/g, " "));
			if (onComment) onComment();
		}
		if (!literal) {
			const foldedValue = value.replace(/\n+/g, "\n$&").replace(/(?:^|\n)([\t ].*)(?:([\n\t ]*)\n(?![\n\t ]))?/g, "$1$2").replace(/\n+/g, `$&${indent}`);
			let literalFallback = false;
			const foldOptions = getFoldOptions(ctx, true);
			if (blockQuote !== "folded" && type !== Scalar.Scalar.BLOCK_FOLDED) foldOptions.onOverflow = () => {
				literalFallback = true;
			};
			const body = foldFlowLines.foldFlowLines(`${start}${foldedValue}${end}`, indent, foldFlowLines.FOLD_BLOCK, foldOptions);
			if (!literalFallback) return `>${header}\n${indent}${body}`;
		}
		value = value.replace(/\n+/g, `$&${indent}`);
		return `|${header}\n${indent}${start}${value}${end}`;
	}
	function plainString(item, ctx, onComment, onChompKeep) {
		const { type, value } = item;
		const { actualString, implicitKey, indent, indentStep, inFlow } = ctx;
		if (implicitKey && value.includes("\n") || inFlow && /[[\]{},]/.test(value)) return quotedString(value, ctx);
		if (/^[\n\t ,[\]{}#&*!|>'"%@`]|^[?-]$|^[?-][ \t]|[\n:][ \t]|[ \t]\n|[\n\t ]#|[\n\t :]$/.test(value)) return implicitKey || inFlow || !value.includes("\n") ? quotedString(value, ctx) : blockString(item, ctx, onComment, onChompKeep);
		if (!implicitKey && !inFlow && type !== Scalar.Scalar.PLAIN && value.includes("\n")) return blockString(item, ctx, onComment, onChompKeep);
		if (containsDocumentMarker(value)) {
			if (indent === "") {
				ctx.forceBlockIndent = true;
				return blockString(item, ctx, onComment, onChompKeep);
			} else if (implicitKey && indent === indentStep) return quotedString(value, ctx);
		}
		const str = value.replace(/\n+/g, `$&\n${indent}`);
		if (actualString) {
			const test = (tag) => tag.default && tag.tag !== "tag:yaml.org,2002:str" && tag.test?.test(str);
			const { compat, tags } = ctx.doc.schema;
			if (tags.some(test) || compat?.some(test)) return quotedString(value, ctx);
		}
		return implicitKey ? str : foldFlowLines.foldFlowLines(str, indent, foldFlowLines.FOLD_FLOW, getFoldOptions(ctx, false));
	}
	function stringifyString(item, ctx, onComment, onChompKeep) {
		const { implicitKey, inFlow } = ctx;
		const ss = typeof item.value === "string" ? item : Object.assign({}, item, { value: String(item.value) });
		let { type } = item;
		if (type !== Scalar.Scalar.QUOTE_DOUBLE) {
			if (/[\x00-\x08\x0b-\x1f\x7f-\x9f\u{D800}-\u{DFFF}]/u.test(ss.value)) type = Scalar.Scalar.QUOTE_DOUBLE;
		}
		const _stringify = (_type) => {
			switch (_type) {
				case Scalar.Scalar.BLOCK_FOLDED:
				case Scalar.Scalar.BLOCK_LITERAL: return implicitKey || inFlow ? quotedString(ss.value, ctx) : blockString(ss, ctx, onComment, onChompKeep);
				case Scalar.Scalar.QUOTE_DOUBLE: return doubleQuotedString(ss.value, ctx);
				case Scalar.Scalar.QUOTE_SINGLE: return singleQuotedString(ss.value, ctx);
				case Scalar.Scalar.PLAIN: return plainString(ss, ctx, onComment, onChompKeep);
				default: return null;
			}
		};
		let res = _stringify(type);
		if (res === null) {
			const { defaultKeyType, defaultStringType } = ctx.options;
			const t = implicitKey && defaultKeyType || defaultStringType;
			res = _stringify(t);
			if (res === null) throw new Error(`Unsupported default string type ${t}`);
		}
		return res;
	}
	exports.stringifyString = stringifyString;
}));
// node_modules/yaml/dist/stringify/stringify.js
var require_stringify = /* @__PURE__ */ __commonJSMin(((exports) => {
	var anchors = require_anchors();
	var identity = require_identity();
	var stringifyComment = require_stringifyComment();
	var stringifyString = require_stringifyString();
	function createStringifyContext(doc, options) {
		const opt = Object.assign({
			blockQuote: true,
			commentString: stringifyComment.stringifyComment,
			defaultKeyType: null,
			defaultStringType: "PLAIN",
			directives: null,
			doubleQuotedAsJSON: false,
			doubleQuotedMinMultiLineLength: 40,
			falseStr: "false",
			flowCollectionPadding: true,
			indentSeq: true,
			lineWidth: 80,
			minContentWidth: 20,
			nullStr: "null",
			simpleKeys: false,
			singleQuote: null,
			trailingComma: false,
			trueStr: "true",
			verifyAliasOrder: true
		}, doc.schema.toStringOptions, options);
		let inFlow;
		switch (opt.collectionStyle) {
			case "block":
				inFlow = false;
				break;
			case "flow":
				inFlow = true;
				break;
			default: inFlow = null;
		}
		return {
			anchors: /* @__PURE__ */ new Set(),
			doc,
			flowCollectionPadding: opt.flowCollectionPadding ? " " : "",
			indent: "",
			indentStep: typeof opt.indent === "number" ? " ".repeat(opt.indent) : "  ",
			inFlow,
			options: opt
		};
	}
	function getTagObject(tags, item) {
		if (item.tag) {
			const match = tags.filter((t) => t.tag === item.tag);
			if (match.length > 0) return match.find((t) => t.format === item.format) ?? match[0];
		}
		let tagObj = void 0;
		let obj;
		if (identity.isScalar(item)) {
			obj = item.value;
			let match = tags.filter((t) => t.identify?.(obj));
			if (match.length > 1) {
				const testMatch = match.filter((t) => t.test);
				if (testMatch.length > 0) match = testMatch;
			}
			tagObj = match.find((t) => t.format === item.format) ?? match.find((t) => !t.format);
		} else {
			obj = item;
			tagObj = tags.find((t) => t.nodeClass && obj instanceof t.nodeClass);
		}
		if (!tagObj) {
			const name = obj?.constructor?.name ?? (obj === null ? "null" : typeof obj);
			throw new Error(`Tag not resolved for ${name} value`);
		}
		return tagObj;
	}
	function stringifyProps(node, tagObj, { anchors: anchors$1, doc }) {
		if (!doc.directives) return "";
		const props = [];
		const anchor = (identity.isScalar(node) || identity.isCollection(node)) && node.anchor;
		if (anchor && anchors.anchorIsValid(anchor)) {
			anchors$1.add(anchor);
			props.push(`&${anchor}`);
		}
		const tag = node.tag ?? (tagObj.default ? null : tagObj.tag);
		if (tag) props.push(doc.directives.tagString(tag));
		return props.join(" ");
	}
	function stringify(item, ctx, onComment, onChompKeep) {
		if (identity.isPair(item)) return item.toString(ctx, onComment, onChompKeep);
		if (identity.isAlias(item)) {
			if (ctx.doc.directives) return item.toString(ctx);
			if (ctx.resolvedAliases?.has(item)) throw new TypeError(`Cannot stringify circular structure without alias nodes`);
			else {
				if (ctx.resolvedAliases) ctx.resolvedAliases.add(item);
				else ctx.resolvedAliases = /* @__PURE__ */ new Set([item]);
				item = item.resolve(ctx.doc);
			}
		}
		let tagObj = void 0;
		const node = identity.isNode(item) ? item : ctx.doc.createNode(item, { onTagObj: (o) => tagObj = o });
		tagObj ?? (tagObj = getTagObject(ctx.doc.schema.tags, node));
		const props = stringifyProps(node, tagObj, ctx);
		if (props.length > 0) ctx.indentAtStart = (ctx.indentAtStart ?? 0) + props.length + 1;
		const str = typeof tagObj.stringify === "function" ? tagObj.stringify(node, ctx, onComment, onChompKeep) : identity.isScalar(node) ? stringifyString.stringifyString(node, ctx, onComment, onChompKeep) : node.toString(ctx, onComment, onChompKeep);
		if (!props) return str;
		return identity.isScalar(node) || str[0] === "{" || str[0] === "[" ? `${props} ${str}` : `${props}\n${ctx.indent}${str}`;
	}
	exports.createStringifyContext = createStringifyContext;
	exports.stringify = stringify;
}));
// node_modules/yaml/dist/stringify/stringifyPair.js
var require_stringifyPair = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var Scalar = require_Scalar();
	var stringify = require_stringify();
	var stringifyComment = require_stringifyComment();
	function stringifyPair({ key, value }, ctx, onComment, onChompKeep) {
		const { allNullValues, doc, indent, indentStep, options: { commentString, indentSeq, simpleKeys } } = ctx;
		let keyComment = identity.isNode(key) && key.comment || null;
		if (simpleKeys) {
			if (keyComment) throw new Error("With simple keys, key nodes cannot have comments");
			if (identity.isCollection(key) || !identity.isNode(key) && typeof key === "object") throw new Error("With simple keys, collection cannot be used as a key value");
		}
		let explicitKey = !simpleKeys && (!key || keyComment && value == null && !ctx.inFlow || identity.isCollection(key) || (identity.isScalar(key) ? key.type === Scalar.Scalar.BLOCK_FOLDED || key.type === Scalar.Scalar.BLOCK_LITERAL : typeof key === "object"));
		ctx = Object.assign({}, ctx, {
			allNullValues: false,
			implicitKey: !explicitKey && (simpleKeys || !allNullValues),
			indent: indent + indentStep
		});
		let keyCommentDone = false;
		let chompKeep = false;
		let str = stringify.stringify(key, ctx, () => keyCommentDone = true, () => chompKeep = true);
		if (!explicitKey && !ctx.inFlow && str.length > 1024) {
			if (simpleKeys) throw new Error("With simple keys, single line scalar must not span more than 1024 characters");
			explicitKey = true;
		}
		if (ctx.inFlow) {
			if (allNullValues || value == null) {
				if (keyCommentDone && onComment) onComment();
				return str === "" ? "?" : explicitKey ? `? ${str}` : str;
			}
		} else if (allNullValues && !simpleKeys || value == null && explicitKey) {
			str = `? ${str}`;
			if (keyComment && !keyCommentDone) str += stringifyComment.lineComment(str, ctx.indent, commentString(keyComment));
			else if (chompKeep && onChompKeep) onChompKeep();
			return str;
		}
		if (keyCommentDone) keyComment = null;
		if (explicitKey) {
			if (keyComment) str += stringifyComment.lineComment(str, ctx.indent, commentString(keyComment));
			str = `? ${str}\n${indent}:`;
		} else {
			str = `${str}:`;
			if (keyComment) str += stringifyComment.lineComment(str, ctx.indent, commentString(keyComment));
		}
		let vsb, vcb, valueComment;
		if (identity.isNode(value)) {
			vsb = !!value.spaceBefore;
			vcb = value.commentBefore;
			valueComment = value.comment;
		} else {
			vsb = false;
			vcb = null;
			valueComment = null;
			if (value && typeof value === "object") value = doc.createNode(value);
		}
		ctx.implicitKey = false;
		if (!explicitKey && !keyComment && identity.isScalar(value)) ctx.indentAtStart = str.length + 1;
		chompKeep = false;
		if (!indentSeq && indentStep.length >= 2 && !ctx.inFlow && !explicitKey && identity.isSeq(value) && !value.flow && !value.tag && !value.anchor) ctx.indent = ctx.indent.substring(2);
		let valueCommentDone = false;
		const valueStr = stringify.stringify(value, ctx, () => valueCommentDone = true, () => chompKeep = true);
		let ws = " ";
		if (keyComment || vsb || vcb) {
			ws = vsb ? "\n" : "";
			if (vcb) {
				const cs = commentString(vcb);
				ws += `\n${stringifyComment.indentComment(cs, ctx.indent)}`;
			}
			if (valueStr === "" && !ctx.inFlow) {
				if (ws === "\n" && valueComment) ws = "\n\n";
			} else ws += `\n${ctx.indent}`;
		} else if (!explicitKey && identity.isCollection(value)) {
			const vs0 = valueStr[0];
			const nl0 = valueStr.indexOf("\n");
			const hasNewline = nl0 !== -1;
			const flow = ctx.inFlow ?? value.flow ?? value.items.length === 0;
			if (hasNewline || !flow) {
				let hasPropsLine = false;
				if (hasNewline && (vs0 === "&" || vs0 === "!")) {
					let sp0 = valueStr.indexOf(" ");
					if (vs0 === "&" && sp0 !== -1 && sp0 < nl0 && valueStr[sp0 + 1] === "!") sp0 = valueStr.indexOf(" ", sp0 + 1);
					if (sp0 === -1 || nl0 < sp0) hasPropsLine = true;
				}
				if (!hasPropsLine) ws = `\n${ctx.indent}`;
			}
		} else if (valueStr === "" || valueStr[0] === "\n") ws = "";
		str += ws + valueStr;
		if (ctx.inFlow) {
			if (valueCommentDone && onComment) onComment();
		} else if (valueComment && !valueCommentDone) str += stringifyComment.lineComment(str, ctx.indent, commentString(valueComment));
		else if (chompKeep && onChompKeep) onChompKeep();
		return str;
	}
	exports.stringifyPair = stringifyPair;
}));
// node_modules/yaml/dist/log.js
var require_log = /* @__PURE__ */ __commonJSMin(((exports) => {
	var node_process = __require("process");
	function debug(logLevel, ...messages) {
		if (logLevel === "debug") console.log(...messages);
	}
	function warn(logLevel, warning) {
		if (logLevel === "debug" || logLevel === "warn") {
			if (typeof node_process.emitWarning === "function") node_process.emitWarning(warning);
			else console.warn(warning);
		}
	}
	exports.debug = debug;
	exports.warn = warn;
}));
// node_modules/yaml/dist/schema/yaml-1.1/merge.js
var require_merge = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var Scalar = require_Scalar();
	const MERGE_KEY = "<<";
	const merge = {
		identify: (value) => value === MERGE_KEY || typeof value === "symbol" && value.description === MERGE_KEY,
		default: "key",
		tag: "tag:yaml.org,2002:merge",
		test: /^<<$/,
		resolve: () => Object.assign(new Scalar.Scalar(Symbol(MERGE_KEY)), { addToJSMap: addMergeToJSMap }),
		stringify: () => MERGE_KEY
	};
	const isMergeKey = (ctx, key) => (merge.identify(key) || identity.isScalar(key) && (!key.type || key.type === Scalar.Scalar.PLAIN) && merge.identify(key.value)) && ctx?.doc.schema.tags.some((tag) => tag.tag === merge.tag && tag.default);
	function addMergeToJSMap(ctx, map, value) {
		const source = resolveAliasValue(ctx, value);
		if (identity.isSeq(source)) for (const it of source.items) mergeValue(ctx, map, it);
		else if (Array.isArray(source)) for (const it of source) mergeValue(ctx, map, it);
		else mergeValue(ctx, map, source);
	}
	function mergeValue(ctx, map, value) {
		const source = resolveAliasValue(ctx, value);
		if (!identity.isMap(source)) throw new Error("Merge sources must be maps or map aliases");
		const srcMap = source.toJSON(null, ctx, Map);
		for (const [key, value] of srcMap) if (map instanceof Map) {
			if (!map.has(key)) map.set(key, value);
		} else if (map instanceof Set) map.add(key);
		else if (!Object.prototype.hasOwnProperty.call(map, key)) Object.defineProperty(map, key, {
			value,
			writable: true,
			enumerable: true,
			configurable: true
		});
		return map;
	}
	function resolveAliasValue(ctx, value) {
		return ctx && identity.isAlias(value) ? value.resolve(ctx.doc, ctx) : value;
	}
	exports.addMergeToJSMap = addMergeToJSMap;
	exports.isMergeKey = isMergeKey;
	exports.merge = merge;
}));
// node_modules/yaml/dist/nodes/addPairToJSMap.js
var require_addPairToJSMap = /* @__PURE__ */ __commonJSMin(((exports) => {
	var log = require_log();
	var merge = require_merge();
	var stringify = require_stringify();
	var identity = require_identity();
	var toJS = require_toJS();
	function addPairToJSMap(ctx, map, { key, value }) {
		if (identity.isNode(key) && key.addToJSMap) key.addToJSMap(ctx, map, value);
		else if (merge.isMergeKey(ctx, key)) merge.addMergeToJSMap(ctx, map, value);
		else {
			const jsKey = toJS.toJS(key, "", ctx);
			if (map instanceof Map) map.set(jsKey, toJS.toJS(value, jsKey, ctx));
			else if (map instanceof Set) map.add(jsKey);
			else {
				const stringKey = stringifyKey(key, jsKey, ctx);
				const jsValue = toJS.toJS(value, stringKey, ctx);
				if (stringKey in map) Object.defineProperty(map, stringKey, {
					value: jsValue,
					writable: true,
					enumerable: true,
					configurable: true
				});
				else map[stringKey] = jsValue;
			}
		}
		return map;
	}
	function stringifyKey(key, jsKey, ctx) {
		if (jsKey === null) return "";
		if (typeof jsKey !== "object") return String(jsKey);
		if (identity.isNode(key) && ctx?.doc) {
			const strCtx = stringify.createStringifyContext(ctx.doc, {});
			strCtx.anchors = /* @__PURE__ */ new Set();
			for (const node of ctx.anchors.keys()) strCtx.anchors.add(node.anchor);
			strCtx.inFlow = true;
			strCtx.inStringifyKey = true;
			const strKey = key.toString(strCtx);
			if (!ctx.mapKeyWarned) {
				let jsonStr = JSON.stringify(strKey);
				if (jsonStr.length > 40) jsonStr = jsonStr.substring(0, 36) + "...\"";
				log.warn(ctx.doc.options.logLevel, `Keys with collection values will be stringified due to JS Object restrictions: ${jsonStr}. Set mapAsMap: true to use object keys.`);
				ctx.mapKeyWarned = true;
			}
			return strKey;
		}
		return JSON.stringify(jsKey);
	}
	exports.addPairToJSMap = addPairToJSMap;
}));
// node_modules/yaml/dist/nodes/Pair.js
var require_Pair = /* @__PURE__ */ __commonJSMin(((exports) => {
	var createNode = require_createNode();
	var stringifyPair = require_stringifyPair();
	var addPairToJSMap = require_addPairToJSMap();
	var identity = require_identity();
	function createPair(key, value, ctx) {
		return new Pair(createNode.createNode(key, void 0, ctx), createNode.createNode(value, void 0, ctx));
	}
	var Pair = class Pair {
		constructor(key, value = null) {
			Object.defineProperty(this, identity.NODE_TYPE, { value: identity.PAIR });
			this.key = key;
			this.value = value;
		}
		clone(schema) {
			let { key, value } = this;
			if (identity.isNode(key)) key = key.clone(schema);
			if (identity.isNode(value)) value = value.clone(schema);
			return new Pair(key, value);
		}
		toJSON(_, ctx) {
			const pair = ctx?.mapAsMap ? /* @__PURE__ */ new Map() : {};
			return addPairToJSMap.addPairToJSMap(ctx, pair, this);
		}
		toString(ctx, onComment, onChompKeep) {
			return ctx?.doc ? stringifyPair.stringifyPair(this, ctx, onComment, onChompKeep) : JSON.stringify(this);
		}
	};
	exports.Pair = Pair;
	exports.createPair = createPair;
}));
// node_modules/yaml/dist/stringify/stringifyCollection.js
var require_stringifyCollection = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var stringify = require_stringify();
	var stringifyComment = require_stringifyComment();
	function stringifyCollection(collection, ctx, options) {
		return (ctx.inFlow ?? collection.flow ? stringifyFlowCollection : stringifyBlockCollection)(collection, ctx, options);
	}
	function stringifyBlockCollection({ comment, items }, ctx, { blockItemPrefix, flowChars, itemIndent, onChompKeep, onComment }) {
		const { indent, options: { commentString } } = ctx;
		const itemCtx = Object.assign({}, ctx, {
			indent: itemIndent,
			type: null
		});
		let chompKeep = false;
		const lines = [];
		for (let i = 0; i < items.length; ++i) {
			const item = items[i];
			let comment = null;
			if (identity.isNode(item)) {
				if (!chompKeep && item.spaceBefore) lines.push("");
				addCommentBefore(ctx, lines, item.commentBefore, chompKeep);
				if (item.comment) comment = item.comment;
			} else if (identity.isPair(item)) {
				const ik = identity.isNode(item.key) ? item.key : null;
				if (ik) {
					if (!chompKeep && ik.spaceBefore) lines.push("");
					addCommentBefore(ctx, lines, ik.commentBefore, chompKeep);
				}
			}
			chompKeep = false;
			let str = stringify.stringify(item, itemCtx, () => comment = null, () => chompKeep = true);
			if (comment) str += stringifyComment.lineComment(str, itemIndent, commentString(comment));
			if (chompKeep && comment) chompKeep = false;
			lines.push(blockItemPrefix + str);
		}
		let str;
		if (lines.length === 0) str = flowChars.start + flowChars.end;
		else {
			str = lines[0];
			for (let i = 1; i < lines.length; ++i) {
				const line = lines[i];
				str += line ? `\n${indent}${line}` : "\n";
			}
		}
		if (comment) {
			str += "\n" + stringifyComment.indentComment(commentString(comment), indent);
			if (onComment) onComment();
		} else if (chompKeep && onChompKeep) onChompKeep();
		return str;
	}
	function stringifyFlowCollection({ items }, ctx, { flowChars, itemIndent }) {
		const { indent, indentStep, flowCollectionPadding: fcPadding, options: { commentString } } = ctx;
		itemIndent += indentStep;
		const itemCtx = Object.assign({}, ctx, {
			indent: itemIndent,
			inFlow: true,
			type: null
		});
		let reqNewline = false;
		let linesAtValue = 0;
		const lines = [];
		for (let i = 0; i < items.length; ++i) {
			const item = items[i];
			let comment = null;
			if (identity.isNode(item)) {
				if (item.spaceBefore) lines.push("");
				addCommentBefore(ctx, lines, item.commentBefore, false);
				if (item.comment) comment = item.comment;
			} else if (identity.isPair(item)) {
				const ik = identity.isNode(item.key) ? item.key : null;
				if (ik) {
					if (ik.spaceBefore) lines.push("");
					addCommentBefore(ctx, lines, ik.commentBefore, false);
					if (ik.comment) reqNewline = true;
				}
				const iv = identity.isNode(item.value) ? item.value : null;
				if (iv) {
					if (iv.comment) comment = iv.comment;
					if (iv.commentBefore) reqNewline = true;
				} else if (item.value == null && ik?.comment) comment = ik.comment;
			}
			if (comment) reqNewline = true;
			let str = stringify.stringify(item, itemCtx, () => comment = null);
			reqNewline || (reqNewline = lines.length > linesAtValue || str.includes("\n"));
			if (i < items.length - 1) str += ",";
			else if (ctx.options.trailingComma) {
				if (ctx.options.lineWidth > 0) reqNewline || (reqNewline = lines.reduce((sum, line) => sum + line.length + 2, 2) + (str.length + 2) > ctx.options.lineWidth);
				if (reqNewline) str += ",";
			}
			if (comment) str += stringifyComment.lineComment(str, itemIndent, commentString(comment));
			lines.push(str);
			linesAtValue = lines.length;
		}
		const { start, end } = flowChars;
		if (lines.length === 0) return start + end;
		else {
			if (!reqNewline) {
				const len = lines.reduce((sum, line) => sum + line.length + 2, 2);
				reqNewline = ctx.options.lineWidth > 0 && len > ctx.options.lineWidth;
			}
			if (reqNewline) {
				let str = start;
				for (const line of lines) str += line ? `\n${indentStep}${indent}${line}` : "\n";
				return `${str}\n${indent}${end}`;
			} else return `${start}${fcPadding}${lines.join(" ")}${fcPadding}${end}`;
		}
	}
	function addCommentBefore({ indent, options: { commentString } }, lines, comment, chompKeep) {
		if (comment && chompKeep) comment = comment.replace(/^\n+/, "");
		if (comment) {
			const ic = stringifyComment.indentComment(commentString(comment), indent);
			lines.push(ic.trimStart());
		}
	}
	exports.stringifyCollection = stringifyCollection;
}));
// node_modules/yaml/dist/nodes/YAMLMap.js
var require_YAMLMap = /* @__PURE__ */ __commonJSMin(((exports) => {
	var stringifyCollection = require_stringifyCollection();
	var addPairToJSMap = require_addPairToJSMap();
	var Collection = require_Collection();
	var identity = require_identity();
	var Pair = require_Pair();
	var Scalar = require_Scalar();
	function findPair(items, key) {
		const k = identity.isScalar(key) ? key.value : key;
		for (const it of items) if (identity.isPair(it)) {
			if (it.key === key || it.key === k) return it;
			if (identity.isScalar(it.key) && it.key.value === k) return it;
		}
	}
	var YAMLMap = class extends Collection.Collection {
		static get tagName() {
			return "tag:yaml.org,2002:map";
		}
		constructor(schema) {
			super(identity.MAP, schema);
			this.items = [];
		}
		/**
		* A generic collection parsing method that can be extended
		* to other node classes that inherit from YAMLMap
		*/
		static from(schema, obj, ctx) {
			const { keepUndefined, replacer } = ctx;
			const map = new this(schema);
			const add = (key, value) => {
				if (typeof replacer === "function") value = replacer.call(obj, key, value);
				else if (Array.isArray(replacer) && !replacer.includes(key)) return;
				if (value !== void 0 || keepUndefined) map.items.push(Pair.createPair(key, value, ctx));
			};
			if (obj instanceof Map) for (const [key, value] of obj) add(key, value);
			else if (obj && typeof obj === "object") for (const key of Object.keys(obj)) add(key, obj[key]);
			if (typeof schema.sortMapEntries === "function") map.items.sort(schema.sortMapEntries);
			return map;
		}
		/**
		* Adds a value to the collection.
		*
		* @param overwrite - If not set `true`, using a key that is already in the
		*   collection will throw. Otherwise, overwrites the previous value.
		*/
		add(pair, overwrite) {
			let _pair;
			if (identity.isPair(pair)) _pair = pair;
			else if (!pair || typeof pair !== "object" || !("key" in pair)) _pair = new Pair.Pair(pair, pair?.value);
			else _pair = new Pair.Pair(pair.key, pair.value);
			const prev = findPair(this.items, _pair.key);
			const sortEntries = this.schema?.sortMapEntries;
			if (prev) {
				if (!overwrite) throw new Error(`Key ${_pair.key} already set`);
				if (identity.isScalar(prev.value) && Scalar.isScalarValue(_pair.value)) prev.value.value = _pair.value;
				else prev.value = _pair.value;
			} else if (sortEntries) {
				const i = this.items.findIndex((item) => sortEntries(_pair, item) < 0);
				if (i === -1) this.items.push(_pair);
				else this.items.splice(i, 0, _pair);
			} else this.items.push(_pair);
		}
		delete(key) {
			const it = findPair(this.items, key);
			if (!it) return false;
			return this.items.splice(this.items.indexOf(it), 1).length > 0;
		}
		get(key, keepScalar) {
			const node = findPair(this.items, key)?.value;
			return (!keepScalar && identity.isScalar(node) ? node.value : node) ?? void 0;
		}
		has(key) {
			return !!findPair(this.items, key);
		}
		set(key, value) {
			this.add(new Pair.Pair(key, value), true);
		}
		/**
		* @param ctx - Conversion context, originally set in Document#toJS()
		* @param {Class} Type - If set, forces the returned collection type
		* @returns Instance of Type, Map, or Object
		*/
		toJSON(_, ctx, Type) {
			const map = Type ? new Type() : ctx?.mapAsMap ? /* @__PURE__ */ new Map() : {};
			if (ctx?.onCreate) ctx.onCreate(map);
			for (const item of this.items) addPairToJSMap.addPairToJSMap(ctx, map, item);
			return map;
		}
		toString(ctx, onComment, onChompKeep) {
			if (!ctx) return JSON.stringify(this);
			for (const item of this.items) if (!identity.isPair(item)) throw new Error(`Map items must all be pairs; found ${JSON.stringify(item)} instead`);
			if (!ctx.allNullValues && this.hasAllNullValues(false)) ctx = Object.assign({}, ctx, { allNullValues: true });
			return stringifyCollection.stringifyCollection(this, ctx, {
				blockItemPrefix: "",
				flowChars: {
					start: "{",
					end: "}"
				},
				itemIndent: ctx.indent || "",
				onChompKeep,
				onComment
			});
		}
	};
	exports.YAMLMap = YAMLMap;
	exports.findPair = findPair;
}));
// node_modules/yaml/dist/schema/common/map.js
var require_map = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var YAMLMap = require_YAMLMap();
	exports.map = {
		collection: "map",
		default: true,
		nodeClass: YAMLMap.YAMLMap,
		tag: "tag:yaml.org,2002:map",
		resolve(map, onError) {
			if (!identity.isMap(map)) onError("Expected a mapping for this tag");
			return map;
		},
		createNode: (schema, obj, ctx) => YAMLMap.YAMLMap.from(schema, obj, ctx)
	};
}));
// node_modules/yaml/dist/nodes/YAMLSeq.js
var require_YAMLSeq = /* @__PURE__ */ __commonJSMin(((exports) => {
	var createNode = require_createNode();
	var stringifyCollection = require_stringifyCollection();
	var Collection = require_Collection();
	var identity = require_identity();
	var Scalar = require_Scalar();
	var toJS = require_toJS();
	var YAMLSeq = class extends Collection.Collection {
		static get tagName() {
			return "tag:yaml.org,2002:seq";
		}
		constructor(schema) {
			super(identity.SEQ, schema);
			this.items = [];
		}
		add(value) {
			this.items.push(value);
		}
		/**
		* Removes a value from the collection.
		*
		* `key` must contain a representation of an integer for this to succeed.
		* It may be wrapped in a `Scalar`.
		*
		* @returns `true` if the item was found and removed.
		*/
		delete(key) {
			const idx = asItemIndex(key);
			if (typeof idx !== "number") return false;
			return this.items.splice(idx, 1).length > 0;
		}
		get(key, keepScalar) {
			const idx = asItemIndex(key);
			if (typeof idx !== "number") return void 0;
			const it = this.items[idx];
			return !keepScalar && identity.isScalar(it) ? it.value : it;
		}
		/**
		* Checks if the collection includes a value with the key `key`.
		*
		* `key` must contain a representation of an integer for this to succeed.
		* It may be wrapped in a `Scalar`.
		*/
		has(key) {
			const idx = asItemIndex(key);
			return typeof idx === "number" && idx < this.items.length;
		}
		/**
		* Sets a value in this collection. For `!!set`, `value` needs to be a
		* boolean to add/remove the item from the set.
		*
		* If `key` does not contain a representation of an integer, this will throw.
		* It may be wrapped in a `Scalar`.
		*/
		set(key, value) {
			const idx = asItemIndex(key);
			if (typeof idx !== "number") throw new Error(`Expected a valid index, not ${key}.`);
			const prev = this.items[idx];
			if (identity.isScalar(prev) && Scalar.isScalarValue(value)) prev.value = value;
			else this.items[idx] = value;
		}
		toJSON(_, ctx) {
			const seq = [];
			if (ctx?.onCreate) ctx.onCreate(seq);
			let i = 0;
			for (const item of this.items) seq.push(toJS.toJS(item, String(i++), ctx));
			return seq;
		}
		toString(ctx, onComment, onChompKeep) {
			if (!ctx) return JSON.stringify(this);
			return stringifyCollection.stringifyCollection(this, ctx, {
				blockItemPrefix: "- ",
				flowChars: {
					start: "[",
					end: "]"
				},
				itemIndent: (ctx.indent || "") + "  ",
				onChompKeep,
				onComment
			});
		}
		static from(schema, obj, ctx) {
			const { replacer } = ctx;
			const seq = new this(schema);
			if (obj && Symbol.iterator in Object(obj)) {
				let i = 0;
				for (let it of obj) {
					if (typeof replacer === "function") {
						const key = obj instanceof Set ? it : String(i++);
						it = replacer.call(obj, key, it);
					}
					seq.items.push(createNode.createNode(it, void 0, ctx));
				}
			}
			return seq;
		}
	};
	function asItemIndex(key) {
		let idx = identity.isScalar(key) ? key.value : key;
		if (idx && typeof idx === "string") idx = Number(idx);
		return typeof idx === "number" && Number.isInteger(idx) && idx >= 0 ? idx : null;
	}
	exports.YAMLSeq = YAMLSeq;
}));
// node_modules/yaml/dist/schema/common/seq.js
var require_seq = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var YAMLSeq = require_YAMLSeq();
	exports.seq = {
		collection: "seq",
		default: true,
		nodeClass: YAMLSeq.YAMLSeq,
		tag: "tag:yaml.org,2002:seq",
		resolve(seq, onError) {
			if (!identity.isSeq(seq)) onError("Expected a sequence for this tag");
			return seq;
		},
		createNode: (schema, obj, ctx) => YAMLSeq.YAMLSeq.from(schema, obj, ctx)
	};
}));
// node_modules/yaml/dist/schema/common/string.js
var require_string = /* @__PURE__ */ __commonJSMin(((exports) => {
	var stringifyString = require_stringifyString();
	exports.string = {
		identify: (value) => typeof value === "string",
		default: true,
		tag: "tag:yaml.org,2002:str",
		resolve: (str) => str,
		stringify(item, ctx, onComment, onChompKeep) {
			ctx = Object.assign({ actualString: true }, ctx);
			return stringifyString.stringifyString(item, ctx, onComment, onChompKeep);
		}
	};
}));
// node_modules/yaml/dist/schema/common/null.js
var require_null = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Scalar = require_Scalar();
	const nullTag = {
		identify: (value) => value == null,
		createNode: () => new Scalar.Scalar(null),
		default: true,
		tag: "tag:yaml.org,2002:null",
		test: /^(?:~|[Nn]ull|NULL)?$/,
		resolve: () => new Scalar.Scalar(null),
		stringify: ({ source }, ctx) => typeof source === "string" && nullTag.test.test(source) ? source : ctx.options.nullStr
	};
	exports.nullTag = nullTag;
}));
// node_modules/yaml/dist/schema/core/bool.js
var require_bool$1 = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Scalar = require_Scalar();
	const boolTag = {
		identify: (value) => typeof value === "boolean",
		default: true,
		tag: "tag:yaml.org,2002:bool",
		test: /^(?:[Tt]rue|TRUE|[Ff]alse|FALSE)$/,
		resolve: (str) => new Scalar.Scalar(str[0] === "t" || str[0] === "T"),
		stringify({ source, value }, ctx) {
			if (source && boolTag.test.test(source)) {
				if (value === (source[0] === "t" || source[0] === "T")) return source;
			}
			return value ? ctx.options.trueStr : ctx.options.falseStr;
		}
	};
	exports.boolTag = boolTag;
}));
// node_modules/yaml/dist/stringify/stringifyNumber.js
var require_stringifyNumber = /* @__PURE__ */ __commonJSMin(((exports) => {
	function stringifyNumber({ format, minFractionDigits, tag, value }) {
		if (typeof value === "bigint") return String(value);
		const num = typeof value === "number" ? value : Number(value);
		if (!isFinite(num)) return isNaN(num) ? ".nan" : num < 0 ? "-.inf" : ".inf";
		let n = Object.is(value, -0) ? "-0" : JSON.stringify(value);
		if (!format && minFractionDigits && (!tag || tag === "tag:yaml.org,2002:float") && /^-?\d/.test(n) && !n.includes("e")) {
			let i = n.indexOf(".");
			if (i < 0) {
				i = n.length;
				n += ".";
			}
			let d = minFractionDigits - (n.length - i - 1);
			while (d-- > 0) n += "0";
		}
		return n;
	}
	exports.stringifyNumber = stringifyNumber;
}));
// node_modules/yaml/dist/schema/core/float.js
var require_float$1 = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Scalar = require_Scalar();
	var stringifyNumber = require_stringifyNumber();
	const floatNaN = {
		identify: (value) => typeof value === "number",
		default: true,
		tag: "tag:yaml.org,2002:float",
		test: /^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,
		resolve: (str) => str.slice(-3).toLowerCase() === "nan" ? NaN : str[0] === "-" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY,
		stringify: stringifyNumber.stringifyNumber
	};
	const floatExp = {
		identify: (value) => typeof value === "number",
		default: true,
		tag: "tag:yaml.org,2002:float",
		format: "EXP",
		test: /^[-+]?(?:\.[0-9]+|[0-9]+(?:\.[0-9]*)?)[eE][-+]?[0-9]+$/,
		resolve: (str) => parseFloat(str),
		stringify(node) {
			const num = Number(node.value);
			return isFinite(num) ? num.toExponential() : stringifyNumber.stringifyNumber(node);
		}
	};
	exports.float = {
		identify: (value) => typeof value === "number",
		default: true,
		tag: "tag:yaml.org,2002:float",
		test: /^[-+]?(?:\.[0-9]+|[0-9]+\.[0-9]*)$/,
		resolve(str) {
			const node = new Scalar.Scalar(parseFloat(str));
			const dot = str.indexOf(".");
			if (dot !== -1 && str[str.length - 1] === "0") node.minFractionDigits = str.length - dot - 1;
			return node;
		},
		stringify: stringifyNumber.stringifyNumber
	};
	exports.floatExp = floatExp;
	exports.floatNaN = floatNaN;
}));
// node_modules/yaml/dist/schema/core/int.js
var require_int$1 = /* @__PURE__ */ __commonJSMin(((exports) => {
	var stringifyNumber = require_stringifyNumber();
	const intIdentify = (value) => typeof value === "bigint" || Number.isInteger(value);
	const intResolve = (str, offset, radix, { intAsBigInt }) => intAsBigInt ? BigInt(str) : parseInt(str.substring(offset), radix);
	function intStringify(node, radix, prefix) {
		const { value } = node;
		if (intIdentify(value) && value >= 0) return prefix + value.toString(radix);
		return stringifyNumber.stringifyNumber(node);
	}
	const intOct = {
		identify: (value) => intIdentify(value) && value >= 0,
		default: true,
		tag: "tag:yaml.org,2002:int",
		format: "OCT",
		test: /^0o[0-7]+$/,
		resolve: (str, _onError, opt) => intResolve(str, 2, 8, opt),
		stringify: (node) => intStringify(node, 8, "0o")
	};
	const int = {
		identify: intIdentify,
		default: true,
		tag: "tag:yaml.org,2002:int",
		test: /^[-+]?[0-9]+$/,
		resolve: (str, _onError, opt) => intResolve(str, 0, 10, opt),
		stringify: stringifyNumber.stringifyNumber
	};
	const intHex = {
		identify: (value) => intIdentify(value) && value >= 0,
		default: true,
		tag: "tag:yaml.org,2002:int",
		format: "HEX",
		test: /^0x[0-9a-fA-F]+$/,
		resolve: (str, _onError, opt) => intResolve(str, 2, 16, opt),
		stringify: (node) => intStringify(node, 16, "0x")
	};
	exports.int = int;
	exports.intHex = intHex;
	exports.intOct = intOct;
}));
// node_modules/yaml/dist/schema/core/schema.js
var require_schema$2 = /* @__PURE__ */ __commonJSMin(((exports) => {
	var map = require_map();
	var _null = require_null();
	var seq = require_seq();
	var string = require_string();
	var bool = require_bool$1();
	var float = require_float$1();
	var int = require_int$1();
	exports.schema = [
		map.map,
		seq.seq,
		string.string,
		_null.nullTag,
		bool.boolTag,
		int.intOct,
		int.int,
		int.intHex,
		float.floatNaN,
		float.floatExp,
		float.float
	];
}));
// node_modules/yaml/dist/schema/json/schema.js
var require_schema$1 = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Scalar = require_Scalar();
	var map = require_map();
	var seq = require_seq();
	function intIdentify(value) {
		return typeof value === "bigint" || Number.isInteger(value);
	}
	const stringifyJSON = ({ value }) => JSON.stringify(value);
	const jsonScalars = [
		{
			identify: (value) => typeof value === "string",
			default: true,
			tag: "tag:yaml.org,2002:str",
			resolve: (str) => str,
			stringify: stringifyJSON
		},
		{
			identify: (value) => value == null,
			createNode: () => new Scalar.Scalar(null),
			default: true,
			tag: "tag:yaml.org,2002:null",
			test: /^null$/,
			resolve: () => null,
			stringify: stringifyJSON
		},
		{
			identify: (value) => typeof value === "boolean",
			default: true,
			tag: "tag:yaml.org,2002:bool",
			test: /^true$|^false$/,
			resolve: (str) => str === "true",
			stringify: stringifyJSON
		},
		{
			identify: intIdentify,
			default: true,
			tag: "tag:yaml.org,2002:int",
			test: /^-?(?:0|[1-9][0-9]*)$/,
			resolve: (str, _onError, { intAsBigInt }) => intAsBigInt ? BigInt(str) : parseInt(str, 10),
			stringify: ({ value }) => intIdentify(value) ? value.toString() : JSON.stringify(value)
		},
		{
			identify: (value) => typeof value === "number",
			default: true,
			tag: "tag:yaml.org,2002:float",
			test: /^-?(?:0|[1-9][0-9]*)(?:\.[0-9]*)?(?:[eE][-+]?[0-9]+)?$/,
			resolve: (str) => parseFloat(str),
			stringify: stringifyJSON
		}
	];
	exports.schema = [map.map, seq.seq].concat(jsonScalars, {
		default: true,
		tag: "",
		test: /^/,
		resolve(str, onError) {
			onError(`Unresolved plain scalar ${JSON.stringify(str)}`);
			return str;
		}
	});
}));
// node_modules/yaml/dist/schema/yaml-1.1/binary.js
var require_binary = /* @__PURE__ */ __commonJSMin(((exports) => {
	var node_buffer = __require("buffer");
	var Scalar = require_Scalar();
	var stringifyString = require_stringifyString();
	exports.binary = {
		identify: (value) => value instanceof Uint8Array,
		default: false,
		tag: "tag:yaml.org,2002:binary",
		/**
		* Returns a Buffer in node and an Uint8Array in browsers
		*
		* To use the resulting buffer as an image, you'll want to do something like:
		*
		*   const blob = new Blob([buffer], { type: 'image/jpeg' })
		*   document.querySelector('#photo').src = URL.createObjectURL(blob)
		*/
		resolve(src, onError) {
			if (typeof node_buffer.Buffer === "function") return node_buffer.Buffer.from(src, "base64");
			else if (typeof atob === "function") {
				const str = atob(src.replace(/[\n\r]/g, ""));
				const buffer = new Uint8Array(str.length);
				for (let i = 0; i < str.length; ++i) buffer[i] = str.charCodeAt(i);
				return buffer;
			} else {
				onError("This environment does not support reading binary tags; either Buffer or atob is required");
				return src;
			}
		},
		stringify({ comment, type, value }, ctx, onComment, onChompKeep) {
			if (!value) return "";
			const buf = value;
			let str;
			if (typeof node_buffer.Buffer === "function") str = buf instanceof node_buffer.Buffer ? buf.toString("base64") : node_buffer.Buffer.from(buf.buffer).toString("base64");
			else if (typeof btoa === "function") {
				let s = "";
				for (let i = 0; i < buf.length; ++i) s += String.fromCharCode(buf[i]);
				str = btoa(s);
			} else throw new Error("This environment does not support writing binary tags; either Buffer or btoa is required");
			type ?? (type = Scalar.Scalar.BLOCK_LITERAL);
			if (type !== Scalar.Scalar.QUOTE_DOUBLE) {
				const lineWidth = Math.max(ctx.options.lineWidth - ctx.indent.length, ctx.options.minContentWidth);
				const n = Math.ceil(str.length / lineWidth);
				const lines = new Array(n);
				for (let i = 0, o = 0; i < n; ++i, o += lineWidth) lines[i] = str.substr(o, lineWidth);
				str = lines.join(type === Scalar.Scalar.BLOCK_LITERAL ? "\n" : " ");
			}
			return stringifyString.stringifyString({
				comment,
				type,
				value: str
			}, ctx, onComment, onChompKeep);
		}
	};
}));
// node_modules/yaml/dist/schema/yaml-1.1/pairs.js
var require_pairs = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var Pair = require_Pair();
	var Scalar = require_Scalar();
	var YAMLSeq = require_YAMLSeq();
	function resolvePairs(seq, onError) {
		if (identity.isSeq(seq)) for (let i = 0; i < seq.items.length; ++i) {
			let item = seq.items[i];
			if (identity.isPair(item)) continue;
			else if (identity.isMap(item)) {
				if (item.items.length > 1) onError("Each pair must have its own sequence indicator");
				const pair = item.items[0] || new Pair.Pair(new Scalar.Scalar(null));
				if (item.commentBefore) pair.key.commentBefore = pair.key.commentBefore ? `${item.commentBefore}\n${pair.key.commentBefore}` : item.commentBefore;
				if (item.comment) {
					const cn = pair.value ?? pair.key;
					cn.comment = cn.comment ? `${item.comment}\n${cn.comment}` : item.comment;
				}
				item = pair;
			}
			seq.items[i] = identity.isPair(item) ? item : new Pair.Pair(item);
		}
		else onError("Expected a sequence for this tag");
		return seq;
	}
	function createPairs(schema, iterable, ctx) {
		const { replacer } = ctx;
		const pairs = new YAMLSeq.YAMLSeq(schema);
		pairs.tag = "tag:yaml.org,2002:pairs";
		let i = 0;
		if (iterable && Symbol.iterator in Object(iterable)) for (let it of iterable) {
			if (typeof replacer === "function") it = replacer.call(iterable, String(i++), it);
			let key, value;
			if (Array.isArray(it)) {
				if (it.length === 2) {
					key = it[0];
					value = it[1];
				} else throw new TypeError(`Expected [key, value] tuple: ${it}`);
			} else if (it && it instanceof Object) {
				const keys = Object.keys(it);
				if (keys.length === 1) {
					key = keys[0];
					value = it[key];
				} else throw new TypeError(`Expected tuple with one key, not ${keys.length} keys`);
			} else key = it;
			pairs.items.push(Pair.createPair(key, value, ctx));
		}
		return pairs;
	}
	const pairs = {
		collection: "seq",
		default: false,
		tag: "tag:yaml.org,2002:pairs",
		resolve: resolvePairs,
		createNode: createPairs
	};
	exports.createPairs = createPairs;
	exports.pairs = pairs;
	exports.resolvePairs = resolvePairs;
}));
// node_modules/yaml/dist/schema/yaml-1.1/omap.js
var require_omap = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var toJS = require_toJS();
	var YAMLMap = require_YAMLMap();
	var YAMLSeq = require_YAMLSeq();
	var pairs = require_pairs();
	var YAMLOMap = class YAMLOMap extends YAMLSeq.YAMLSeq {
		constructor() {
			super();
			this.add = YAMLMap.YAMLMap.prototype.add.bind(this);
			this.delete = YAMLMap.YAMLMap.prototype.delete.bind(this);
			this.get = YAMLMap.YAMLMap.prototype.get.bind(this);
			this.has = YAMLMap.YAMLMap.prototype.has.bind(this);
			this.set = YAMLMap.YAMLMap.prototype.set.bind(this);
			this.tag = YAMLOMap.tag;
		}
		/**
		* If `ctx` is given, the return type is actually `Map<unknown, unknown>`,
		* but TypeScript won't allow widening the signature of a child method.
		*/
		toJSON(_, ctx) {
			if (!ctx) return super.toJSON(_);
			const map = /* @__PURE__ */ new Map();
			if (ctx?.onCreate) ctx.onCreate(map);
			for (const pair of this.items) {
				let key, value;
				if (identity.isPair(pair)) {
					key = toJS.toJS(pair.key, "", ctx);
					value = toJS.toJS(pair.value, key, ctx);
				} else key = toJS.toJS(pair, "", ctx);
				if (map.has(key)) throw new Error("Ordered maps must not include duplicate keys");
				map.set(key, value);
			}
			return map;
		}
		static from(schema, iterable, ctx) {
			const pairs$1 = pairs.createPairs(schema, iterable, ctx);
			const omap = new this();
			omap.items = pairs$1.items;
			return omap;
		}
	};
	YAMLOMap.tag = "tag:yaml.org,2002:omap";
	const omap = {
		collection: "seq",
		identify: (value) => value instanceof Map,
		nodeClass: YAMLOMap,
		default: false,
		tag: "tag:yaml.org,2002:omap",
		resolve(seq, onError) {
			const pairs$1 = pairs.resolvePairs(seq, onError);
			const seenKeys = [];
			for (const { key } of pairs$1.items) if (identity.isScalar(key)) {
				if (seenKeys.includes(key.value)) onError(`Ordered maps must not include duplicate keys: ${key.value}`);
				else seenKeys.push(key.value);
			}
			return Object.assign(new YAMLOMap(), pairs$1);
		},
		createNode: (schema, iterable, ctx) => YAMLOMap.from(schema, iterable, ctx)
	};
	exports.YAMLOMap = YAMLOMap;
	exports.omap = omap;
}));
// node_modules/yaml/dist/schema/yaml-1.1/bool.js
var require_bool = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Scalar = require_Scalar();
	function boolStringify({ value, source }, ctx) {
		if (source && (value ? trueTag : falseTag).test.test(source)) return source;
		return value ? ctx.options.trueStr : ctx.options.falseStr;
	}
	const trueTag = {
		identify: (value) => value === true,
		default: true,
		tag: "tag:yaml.org,2002:bool",
		test: /^(?:Y|y|[Yy]es|YES|[Tt]rue|TRUE|[Oo]n|ON)$/,
		resolve: () => new Scalar.Scalar(true),
		stringify: boolStringify
	};
	const falseTag = {
		identify: (value) => value === false,
		default: true,
		tag: "tag:yaml.org,2002:bool",
		test: /^(?:N|n|[Nn]o|NO|[Ff]alse|FALSE|[Oo]ff|OFF)$/,
		resolve: () => new Scalar.Scalar(false),
		stringify: boolStringify
	};
	exports.falseTag = falseTag;
	exports.trueTag = trueTag;
}));
// node_modules/yaml/dist/schema/yaml-1.1/float.js
var require_float = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Scalar = require_Scalar();
	var stringifyNumber = require_stringifyNumber();
	const floatNaN = {
		identify: (value) => typeof value === "number",
		default: true,
		tag: "tag:yaml.org,2002:float",
		test: /^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,
		resolve: (str) => str.slice(-3).toLowerCase() === "nan" ? NaN : str[0] === "-" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY,
		stringify: stringifyNumber.stringifyNumber
	};
	const floatExp = {
		identify: (value) => typeof value === "number",
		default: true,
		tag: "tag:yaml.org,2002:float",
		format: "EXP",
		test: /^[-+]?(?:[0-9][0-9_]*)?(?:\.[0-9_]*)?[eE][-+]?[0-9]+$/,
		resolve: (str) => parseFloat(str.replace(/_/g, "")),
		stringify(node) {
			const num = Number(node.value);
			return isFinite(num) ? num.toExponential() : stringifyNumber.stringifyNumber(node);
		}
	};
	exports.float = {
		identify: (value) => typeof value === "number",
		default: true,
		tag: "tag:yaml.org,2002:float",
		test: /^[-+]?(?:[0-9][0-9_]*)?\.[0-9_]*$/,
		resolve(str) {
			const node = new Scalar.Scalar(parseFloat(str.replace(/_/g, "")));
			const dot = str.indexOf(".");
			if (dot !== -1) {
				const f = str.substring(dot + 1).replace(/_/g, "");
				if (f[f.length - 1] === "0") node.minFractionDigits = f.length;
			}
			return node;
		},
		stringify: stringifyNumber.stringifyNumber
	};
	exports.floatExp = floatExp;
	exports.floatNaN = floatNaN;
}));
// node_modules/yaml/dist/schema/yaml-1.1/int.js
var require_int = /* @__PURE__ */ __commonJSMin(((exports) => {
	var stringifyNumber = require_stringifyNumber();
	const intIdentify = (value) => typeof value === "bigint" || Number.isInteger(value);
	function intResolve(str, offset, radix, { intAsBigInt }) {
		const sign = str[0];
		if (sign === "-" || sign === "+") offset += 1;
		str = str.substring(offset).replace(/_/g, "");
		if (intAsBigInt) {
			switch (radix) {
				case 2:
					str = `0b${str}`;
					break;
				case 8:
					str = `0o${str}`;
					break;
				case 16: str = `0x${str}`;
			}
			const n = BigInt(str);
			return sign === "-" ? BigInt(-1) * n : n;
		}
		const n = parseInt(str, radix);
		return sign === "-" ? -1 * n : n;
	}
	function intStringify(node, radix, prefix) {
		const { value } = node;
		if (intIdentify(value)) {
			const str = value.toString(radix);
			return value < 0 ? "-" + prefix + str.substr(1) : prefix + str;
		}
		return stringifyNumber.stringifyNumber(node);
	}
	const intBin = {
		identify: intIdentify,
		default: true,
		tag: "tag:yaml.org,2002:int",
		format: "BIN",
		test: /^[-+]?0b[0-1_]+$/,
		resolve: (str, _onError, opt) => intResolve(str, 2, 2, opt),
		stringify: (node) => intStringify(node, 2, "0b")
	};
	const intOct = {
		identify: intIdentify,
		default: true,
		tag: "tag:yaml.org,2002:int",
		format: "OCT",
		test: /^[-+]?0[0-7_]+$/,
		resolve: (str, _onError, opt) => intResolve(str, 1, 8, opt),
		stringify: (node) => intStringify(node, 8, "0")
	};
	const int = {
		identify: intIdentify,
		default: true,
		tag: "tag:yaml.org,2002:int",
		test: /^[-+]?[0-9][0-9_]*$/,
		resolve: (str, _onError, opt) => intResolve(str, 0, 10, opt),
		stringify: stringifyNumber.stringifyNumber
	};
	const intHex = {
		identify: intIdentify,
		default: true,
		tag: "tag:yaml.org,2002:int",
		format: "HEX",
		test: /^[-+]?0x[0-9a-fA-F_]+$/,
		resolve: (str, _onError, opt) => intResolve(str, 2, 16, opt),
		stringify: (node) => intStringify(node, 16, "0x")
	};
	exports.int = int;
	exports.intBin = intBin;
	exports.intHex = intHex;
	exports.intOct = intOct;
}));
// node_modules/yaml/dist/schema/yaml-1.1/set.js
var require_set = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var Pair = require_Pair();
	var YAMLMap = require_YAMLMap();
	var YAMLSet = class YAMLSet extends YAMLMap.YAMLMap {
		constructor(schema) {
			super(schema);
			this.tag = YAMLSet.tag;
		}
		add(key) {
			let pair;
			if (identity.isPair(key)) pair = key;
			else if (key && typeof key === "object" && "key" in key && "value" in key && key.value === null) pair = new Pair.Pair(key.key, null);
			else pair = new Pair.Pair(key, null);
			if (!YAMLMap.findPair(this.items, pair.key)) this.items.push(pair);
		}
		/**
		* If `keepPair` is `true`, returns the Pair matching `key`.
		* Otherwise, returns the value of that Pair's key.
		*/
		get(key, keepPair) {
			const pair = YAMLMap.findPair(this.items, key);
			return !keepPair && identity.isPair(pair) ? identity.isScalar(pair.key) ? pair.key.value : pair.key : pair;
		}
		set(key, value) {
			if (typeof value !== "boolean") throw new Error(`Expected boolean value for set(key, value) in a YAML set, not ${typeof value}`);
			const prev = YAMLMap.findPair(this.items, key);
			if (prev && !value) this.items.splice(this.items.indexOf(prev), 1);
			else if (!prev && value) this.items.push(new Pair.Pair(key));
		}
		toJSON(_, ctx) {
			return super.toJSON(_, ctx, Set);
		}
		toString(ctx, onComment, onChompKeep) {
			if (!ctx) return JSON.stringify(this);
			if (this.hasAllNullValues(true)) return super.toString(Object.assign({}, ctx, { allNullValues: true }), onComment, onChompKeep);
			else throw new Error("Set items must all have null values");
		}
		static from(schema, iterable, ctx) {
			const { replacer } = ctx;
			const set = new this(schema);
			if (iterable && Symbol.iterator in Object(iterable)) for (let value of iterable) {
				if (typeof replacer === "function") value = replacer.call(iterable, value, value);
				set.items.push(Pair.createPair(value, null, ctx));
			}
			return set;
		}
	};
	YAMLSet.tag = "tag:yaml.org,2002:set";
	const set = {
		collection: "map",
		identify: (value) => value instanceof Set,
		nodeClass: YAMLSet,
		default: false,
		tag: "tag:yaml.org,2002:set",
		createNode: (schema, iterable, ctx) => YAMLSet.from(schema, iterable, ctx),
		resolve(map, onError) {
			if (identity.isMap(map)) {
				if (map.hasAllNullValues(true)) return Object.assign(new YAMLSet(), map);
				else onError("Set items must all have null values");
			} else onError("Expected a mapping for this tag");
			return map;
		}
	};
	exports.YAMLSet = YAMLSet;
	exports.set = set;
}));
// node_modules/yaml/dist/schema/yaml-1.1/timestamp.js
var require_timestamp = /* @__PURE__ */ __commonJSMin(((exports) => {
	var stringifyNumber = require_stringifyNumber();
	/** Internal types handle bigint as number, because TS can't figure it out. */
	function parseSexagesimal(str, asBigInt) {
		const sign = str[0];
		const parts = sign === "-" || sign === "+" ? str.substring(1) : str;
		const num = (n) => asBigInt ? BigInt(n) : Number(n);
		const res = parts.replace(/_/g, "").split(":").reduce((res, p) => res * num(60) + num(p), num(0));
		return sign === "-" ? num(-1) * res : res;
	}
	/**
	* hhhh:mm:ss.sss
	*
	* Internal types handle bigint as number, because TS can't figure it out.
	*/
	function stringifySexagesimal(node) {
		let { value } = node;
		let num = (n) => n;
		if (typeof value === "bigint") num = (n) => BigInt(n);
		else if (isNaN(value) || !isFinite(value)) return stringifyNumber.stringifyNumber(node);
		let sign = "";
		if (value < 0) {
			sign = "-";
			value *= num(-1);
		}
		const _60 = num(60);
		const parts = [value % _60];
		if (value < 60) parts.unshift(0);
		else {
			value = (value - parts[0]) / _60;
			parts.unshift(value % _60);
			if (value >= 60) {
				value = (value - parts[0]) / _60;
				parts.unshift(value);
			}
		}
		return sign + parts.map((n) => String(n).padStart(2, "0")).join(":").replace(/000000\d*$/, "");
	}
	const intTime = {
		identify: (value) => typeof value === "bigint" || Number.isInteger(value),
		default: true,
		tag: "tag:yaml.org,2002:int",
		format: "TIME",
		test: /^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+$/,
		resolve: (str, _onError, { intAsBigInt }) => parseSexagesimal(str, intAsBigInt),
		stringify: stringifySexagesimal
	};
	const floatTime = {
		identify: (value) => typeof value === "number",
		default: true,
		tag: "tag:yaml.org,2002:float",
		format: "TIME",
		test: /^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+\.[0-9_]*$/,
		resolve: (str) => parseSexagesimal(str, false),
		stringify: stringifySexagesimal
	};
	const timestamp = {
		identify: (value) => value instanceof Date,
		default: true,
		tag: "tag:yaml.org,2002:timestamp",
		test: RegExp("^([0-9]{4})-([0-9]{1,2})-([0-9]{1,2})(?:(?:t|T|[ \\t]+)([0-9]{1,2}):([0-9]{1,2}):([0-9]{1,2}(\\.[0-9]+)?)(?:[ \\t]*(Z|[-+][012]?[0-9](?::[0-9]{2})?))?)?$"),
		resolve(str) {
			const match = str.match(timestamp.test);
			if (!match) throw new Error("!!timestamp expects a date, starting with yyyy-mm-dd");
			const [, year, month, day, hour, minute, second] = match.map(Number);
			const millisec = match[7] ? Number((match[7] + "00").substr(1, 3)) : 0;
			let date = Date.UTC(year, month - 1, day, hour || 0, minute || 0, second || 0, millisec);
			const tz = match[8];
			if (tz && tz !== "Z") {
				let d = parseSexagesimal(tz, false);
				if (Math.abs(d) < 30) d *= 60;
				date -= 6e4 * d;
			}
			return new Date(date);
		},
		stringify: ({ value }) => value?.toISOString().replace(/(T00:00:00)?\.000Z$/, "") ?? ""
	};
	exports.floatTime = floatTime;
	exports.intTime = intTime;
	exports.timestamp = timestamp;
}));
// node_modules/yaml/dist/schema/yaml-1.1/schema.js
var require_schema = /* @__PURE__ */ __commonJSMin(((exports) => {
	var map = require_map();
	var _null = require_null();
	var seq = require_seq();
	var string = require_string();
	var binary = require_binary();
	var bool = require_bool();
	var float = require_float();
	var int = require_int();
	var merge = require_merge();
	var omap = require_omap();
	var pairs = require_pairs();
	var set = require_set();
	var timestamp = require_timestamp();
	exports.schema = [
		map.map,
		seq.seq,
		string.string,
		_null.nullTag,
		bool.trueTag,
		bool.falseTag,
		int.intBin,
		int.intOct,
		int.int,
		int.intHex,
		float.floatNaN,
		float.floatExp,
		float.float,
		binary.binary,
		merge.merge,
		omap.omap,
		pairs.pairs,
		set.set,
		timestamp.intTime,
		timestamp.floatTime,
		timestamp.timestamp
	];
}));
// node_modules/yaml/dist/schema/tags.js
var require_tags = /* @__PURE__ */ __commonJSMin(((exports) => {
	var map = require_map();
	var _null = require_null();
	var seq = require_seq();
	var string = require_string();
	var bool = require_bool$1();
	var float = require_float$1();
	var int = require_int$1();
	var schema = require_schema$2();
	var schema$1 = require_schema$1();
	var binary = require_binary();
	var merge = require_merge();
	var omap = require_omap();
	var pairs = require_pairs();
	var schema$2 = require_schema();
	var set = require_set();
	var timestamp = require_timestamp();
	const schemas = /* @__PURE__ */ new Map([
		["core", schema.schema],
		["failsafe", [
			map.map,
			seq.seq,
			string.string
		]],
		["json", schema$1.schema],
		["yaml11", schema$2.schema],
		["yaml-1.1", schema$2.schema]
	]);
	const tagsByName = {
		binary: binary.binary,
		bool: bool.boolTag,
		float: float.float,
		floatExp: float.floatExp,
		floatNaN: float.floatNaN,
		floatTime: timestamp.floatTime,
		int: int.int,
		intHex: int.intHex,
		intOct: int.intOct,
		intTime: timestamp.intTime,
		map: map.map,
		merge: merge.merge,
		null: _null.nullTag,
		omap: omap.omap,
		pairs: pairs.pairs,
		seq: seq.seq,
		set: set.set,
		timestamp: timestamp.timestamp
	};
	function getTags(customTags, schemaName, addMergeTag) {
		const schemaTags = schemas.get(schemaName);
		if (schemaTags && !customTags) return addMergeTag && !schemaTags.includes(merge.merge) ? schemaTags.concat(merge.merge) : schemaTags.slice();
		let tags = schemaTags;
		if (!tags) {
			if (Array.isArray(customTags)) tags = [];
			else {
				const keys = Array.from(schemas.keys()).filter((key) => key !== "yaml11").map((key) => JSON.stringify(key)).join(", ");
				throw new Error(`Unknown schema "${schemaName}"; use one of ${keys} or define customTags array`);
			}
		}
		if (Array.isArray(customTags)) for (const tag of customTags) tags = tags.concat(tag);
		else if (typeof customTags === "function") tags = customTags(tags.slice());
		if (addMergeTag) tags = tags.concat(merge.merge);
		return tags.reduce((tags, tag) => {
			const tagObj = typeof tag === "string" ? tagsByName[tag] : tag;
			if (!tagObj) {
				const tagName = JSON.stringify(tag);
				const keys = Object.keys(tagsByName).map((key) => JSON.stringify(key)).join(", ");
				throw new Error(`Unknown custom tag ${tagName}; use one of ${keys}`);
			}
			if (!tags.includes(tagObj)) tags.push(tagObj);
			return tags;
		}, []);
	}
	exports.coreKnownTags = {
		"tag:yaml.org,2002:binary": binary.binary,
		"tag:yaml.org,2002:merge": merge.merge,
		"tag:yaml.org,2002:omap": omap.omap,
		"tag:yaml.org,2002:pairs": pairs.pairs,
		"tag:yaml.org,2002:set": set.set,
		"tag:yaml.org,2002:timestamp": timestamp.timestamp
	};
	exports.getTags = getTags;
}));
// node_modules/yaml/dist/schema/Schema.js
var require_Schema = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var map = require_map();
	var seq = require_seq();
	var string = require_string();
	var tags = require_tags();
	const sortMapEntriesByKey = (a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0;
	exports.Schema = class Schema {
		constructor({ compat, customTags, merge, resolveKnownTags, schema, sortMapEntries, toStringDefaults }) {
			this.compat = Array.isArray(compat) ? tags.getTags(compat, "compat") : compat ? tags.getTags(null, compat) : null;
			this.name = typeof schema === "string" && schema || "core";
			this.knownTags = resolveKnownTags ? tags.coreKnownTags : {};
			this.tags = tags.getTags(customTags, this.name, merge);
			this.toStringOptions = toStringDefaults ?? null;
			Object.defineProperty(this, identity.MAP, { value: map.map });
			Object.defineProperty(this, identity.SCALAR, { value: string.string });
			Object.defineProperty(this, identity.SEQ, { value: seq.seq });
			this.sortMapEntries = typeof sortMapEntries === "function" ? sortMapEntries : sortMapEntries === true ? sortMapEntriesByKey : null;
		}
		clone() {
			const copy = Object.create(Schema.prototype, Object.getOwnPropertyDescriptors(this));
			copy.tags = this.tags.slice();
			return copy;
		}
	};
}));
// node_modules/yaml/dist/stringify/stringifyDocument.js
var require_stringifyDocument = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var stringify = require_stringify();
	var stringifyComment = require_stringifyComment();
	function stringifyDocument(doc, options) {
		const lines = [];
		let hasDirectives = options.directives === true;
		if (options.directives !== false && doc.directives) {
			const dir = doc.directives.toString(doc);
			if (dir) {
				lines.push(dir);
				hasDirectives = true;
			} else if (doc.directives.docStart) hasDirectives = true;
		}
		if (hasDirectives) lines.push("---");
		const ctx = stringify.createStringifyContext(doc, options);
		const { commentString } = ctx.options;
		if (doc.commentBefore) {
			if (lines.length !== 1) lines.unshift("");
			const cs = commentString(doc.commentBefore);
			lines.unshift(stringifyComment.indentComment(cs, ""));
		}
		let chompKeep = false;
		let contentComment = null;
		if (doc.contents) {
			if (identity.isNode(doc.contents)) {
				if (doc.contents.spaceBefore && hasDirectives) lines.push("");
				if (doc.contents.commentBefore) {
					const cs = commentString(doc.contents.commentBefore);
					lines.push(stringifyComment.indentComment(cs, ""));
				}
				ctx.forceBlockIndent = !!doc.comment;
				contentComment = doc.contents.comment;
			}
			const onChompKeep = contentComment ? void 0 : () => chompKeep = true;
			let body = stringify.stringify(doc.contents, ctx, () => contentComment = null, onChompKeep);
			if (contentComment) body += stringifyComment.lineComment(body, "", commentString(contentComment));
			if ((body[0] === "|" || body[0] === ">") && lines[lines.length - 1] === "---") lines[lines.length - 1] = `--- ${body}`;
			else lines.push(body);
		} else lines.push(stringify.stringify(doc.contents, ctx));
		if (doc.directives?.docEnd) {
			if (doc.comment) {
				const cs = commentString(doc.comment);
				if (cs.includes("\n")) {
					lines.push("...");
					lines.push(stringifyComment.indentComment(cs, ""));
				} else lines.push(`... ${cs}`);
			} else lines.push("...");
		} else {
			let dc = doc.comment;
			if (dc && chompKeep) dc = dc.replace(/^\n+/, "");
			if (dc) {
				if ((!chompKeep || contentComment) && lines[lines.length - 1] !== "") lines.push("");
				lines.push(stringifyComment.indentComment(commentString(dc), ""));
			}
		}
		return lines.join("\n") + "\n";
	}
	exports.stringifyDocument = stringifyDocument;
}));
// node_modules/yaml/dist/doc/Document.js
var require_Document = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Alias = require_Alias();
	var Collection = require_Collection();
	var identity = require_identity();
	var Pair = require_Pair();
	var toJS = require_toJS();
	var Schema = require_Schema();
	var stringifyDocument = require_stringifyDocument();
	var anchors = require_anchors();
	var applyReviver = require_applyReviver();
	var createNode = require_createNode();
	var directives = require_directives();
	function assertCollection(contents) {
		if (identity.isCollection(contents)) return true;
		throw new Error("Expected a YAML collection as document contents");
	}
	exports.Document = class Document {
		constructor(value, replacer, options) {
			/** A comment before this Document */
			this.commentBefore = null;
			/** A comment immediately after this Document */
			this.comment = null;
			/** Errors encountered during parsing. */
			this.errors = [];
			/** Warnings encountered during parsing. */
			this.warnings = [];
			Object.defineProperty(this, identity.NODE_TYPE, { value: identity.DOC });
			let _replacer = null;
			if (typeof replacer === "function" || Array.isArray(replacer)) _replacer = replacer;
			else if (options === void 0 && replacer) {
				options = replacer;
				replacer = void 0;
			}
			const opt = Object.assign({
				intAsBigInt: false,
				keepSourceTokens: false,
				logLevel: "warn",
				prettyErrors: true,
				strict: true,
				stringKeys: false,
				uniqueKeys: true,
				version: "1.2"
			}, options);
			this.options = opt;
			let { version } = opt;
			if (options?._directives) {
				this.directives = options._directives.atDocument();
				if (this.directives.yaml.explicit) version = this.directives.yaml.version;
			} else this.directives = new directives.Directives({ version });
			this.setSchema(version, options);
			this.contents = value === void 0 ? null : this.createNode(value, _replacer, options);
		}
		/**
		* Create a deep copy of this Document and its contents.
		*
		* Custom Node values that inherit from `Object` still refer to their original instances.
		*/
		clone() {
			const copy = Object.create(Document.prototype, { [identity.NODE_TYPE]: { value: identity.DOC } });
			copy.commentBefore = this.commentBefore;
			copy.comment = this.comment;
			copy.errors = this.errors.slice();
			copy.warnings = this.warnings.slice();
			copy.options = Object.assign({}, this.options);
			if (this.directives) copy.directives = this.directives.clone();
			copy.schema = this.schema.clone();
			copy.contents = identity.isNode(this.contents) ? this.contents.clone(copy.schema) : this.contents;
			if (this.range) copy.range = this.range.slice();
			return copy;
		}
		/** Adds a value to the document. */
		add(value) {
			if (assertCollection(this.contents)) this.contents.add(value);
		}
		/** Adds a value to the document. */
		addIn(path, value) {
			if (assertCollection(this.contents)) this.contents.addIn(path, value);
		}
		/**
		* Create a new `Alias` node, ensuring that the target `node` has the required anchor.
		*
		* If `node` already has an anchor, `name` is ignored.
		* Otherwise, the `node.anchor` value will be set to `name`,
		* or if an anchor with that name is already present in the document,
		* `name` will be used as a prefix for a new unique anchor.
		* If `name` is undefined, the generated anchor will use 'a' as a prefix.
		*/
		createAlias(node, name) {
			if (!node.anchor) {
				const prev = anchors.anchorNames(this);
				node.anchor = !name || prev.has(name) ? anchors.findNewAnchor(name || "a", prev) : name;
			}
			return new Alias.Alias(node.anchor);
		}
		createNode(value, replacer, options) {
			let _replacer = void 0;
			if (typeof replacer === "function") {
				value = replacer.call({ "": value }, "", value);
				_replacer = replacer;
			} else if (Array.isArray(replacer)) {
				const keyToStr = (v) => typeof v === "number" || v instanceof String || v instanceof Number;
				const asStr = replacer.filter(keyToStr).map(String);
				if (asStr.length > 0) replacer = replacer.concat(asStr);
				_replacer = replacer;
			} else if (options === void 0 && replacer) {
				options = replacer;
				replacer = void 0;
			}
			const { aliasDuplicateObjects, anchorPrefix, flow, keepUndefined, onTagObj, tag } = options ?? {};
			const { onAnchor, setAnchors, sourceObjects } = anchors.createNodeAnchors(this, anchorPrefix || "a");
			const ctx = {
				aliasDuplicateObjects: aliasDuplicateObjects ?? true,
				keepUndefined: keepUndefined ?? false,
				onAnchor,
				onTagObj,
				replacer: _replacer,
				schema: this.schema,
				sourceObjects
			};
			const node = createNode.createNode(value, tag, ctx);
			if (flow && identity.isCollection(node)) node.flow = true;
			setAnchors();
			return node;
		}
		/**
		* Convert a key and a value into a `Pair` using the current schema,
		* recursively wrapping all values as `Scalar` or `Collection` nodes.
		*/
		createPair(key, value, options = {}) {
			const k = this.createNode(key, null, options);
			const v = this.createNode(value, null, options);
			return new Pair.Pair(k, v);
		}
		/**
		* Removes a value from the document.
		* @returns `true` if the item was found and removed.
		*/
		delete(key) {
			return assertCollection(this.contents) ? this.contents.delete(key) : false;
		}
		/**
		* Removes a value from the document.
		* @returns `true` if the item was found and removed.
		*/
		deleteIn(path) {
			if (Collection.isEmptyPath(path)) {
				if (this.contents == null) return false;
				this.contents = null;
				return true;
			}
			return assertCollection(this.contents) ? this.contents.deleteIn(path) : false;
		}
		/**
		* Returns item at `key`, or `undefined` if not found. By default unwraps
		* scalar values from their surrounding node; to disable set `keepScalar` to
		* `true` (collections are always returned intact).
		*/
		get(key, keepScalar) {
			return identity.isCollection(this.contents) ? this.contents.get(key, keepScalar) : void 0;
		}
		/**
		* Returns item at `path`, or `undefined` if not found. By default unwraps
		* scalar values from their surrounding node; to disable set `keepScalar` to
		* `true` (collections are always returned intact).
		*/
		getIn(path, keepScalar) {
			if (Collection.isEmptyPath(path)) return !keepScalar && identity.isScalar(this.contents) ? this.contents.value : this.contents;
			return identity.isCollection(this.contents) ? this.contents.getIn(path, keepScalar) : void 0;
		}
		/**
		* Checks if the document includes a value with the key `key`.
		*/
		has(key) {
			return identity.isCollection(this.contents) ? this.contents.has(key) : false;
		}
		/**
		* Checks if the document includes a value at `path`.
		*/
		hasIn(path) {
			if (Collection.isEmptyPath(path)) return this.contents !== void 0;
			return identity.isCollection(this.contents) ? this.contents.hasIn(path) : false;
		}
		/**
		* Sets a value in this document. For `!!set`, `value` needs to be a
		* boolean to add/remove the item from the set.
		*/
		set(key, value) {
			if (this.contents == null) this.contents = Collection.collectionFromPath(this.schema, [key], value);
			else if (assertCollection(this.contents)) this.contents.set(key, value);
		}
		/**
		* Sets a value in this document. For `!!set`, `value` needs to be a
		* boolean to add/remove the item from the set.
		*/
		setIn(path, value) {
			if (Collection.isEmptyPath(path)) this.contents = value;
			else if (this.contents == null) this.contents = Collection.collectionFromPath(this.schema, Array.from(path), value);
			else if (assertCollection(this.contents)) this.contents.setIn(path, value);
		}
		/**
		* Change the YAML version and schema used by the document.
		* A `null` version disables support for directives, explicit tags, anchors, and aliases.
		* It also requires the `schema` option to be given as a `Schema` instance value.
		*
		* Overrides all previously set schema options.
		*/
		setSchema(version, options = {}) {
			if (typeof version === "number") version = String(version);
			let opt;
			switch (version) {
				case "1.1":
					if (this.directives) this.directives.yaml.version = "1.1";
					else this.directives = new directives.Directives({ version: "1.1" });
					opt = {
						resolveKnownTags: false,
						schema: "yaml-1.1"
					};
					break;
				case "1.2":
				case "next":
					if (this.directives) this.directives.yaml.version = version;
					else this.directives = new directives.Directives({ version });
					opt = {
						resolveKnownTags: true,
						schema: "core"
					};
					break;
				case null:
					if (this.directives) delete this.directives;
					opt = null;
					break;
				default: {
					const sv = JSON.stringify(version);
					throw new Error(`Expected '1.1', '1.2' or null as first argument, but found: ${sv}`);
				}
			}
			if (options.schema instanceof Object) this.schema = options.schema;
			else if (opt) this.schema = new Schema.Schema(Object.assign(opt, options));
			else throw new Error(`With a null YAML version, the { schema: Schema } option is required`);
		}
		toJS({ json, jsonArg, mapAsMap, maxAliasCount, onAnchor, reviver } = {}) {
			const ctx = {
				anchors: /* @__PURE__ */ new Map(),
				doc: this,
				keep: !json,
				mapAsMap: mapAsMap === true,
				mapKeyWarned: false,
				maxAliasCount: typeof maxAliasCount === "number" ? maxAliasCount : 100
			};
			const res = toJS.toJS(this.contents, jsonArg ?? "", ctx);
			if (typeof onAnchor === "function") for (const { count, res } of ctx.anchors.values()) onAnchor(res, count);
			return typeof reviver === "function" ? applyReviver.applyReviver(reviver, { "": res }, "", res) : res;
		}
		/**
		* A JSON representation of the document `contents`.
		*
		* @param jsonArg Used by `JSON.stringify` to indicate the array index or
		*   property name.
		*/
		toJSON(jsonArg, onAnchor) {
			return this.toJS({
				json: true,
				jsonArg,
				mapAsMap: false,
				onAnchor
			});
		}
		/** A YAML representation of the document. */
		toString(options = {}) {
			if (this.errors.length > 0) throw new Error("Document with errors cannot be stringified");
			if ("indent" in options && (!Number.isInteger(options.indent) || Number(options.indent) <= 0)) {
				const s = JSON.stringify(options.indent);
				throw new Error(`"indent" option must be a positive integer, not ${s}`);
			}
			return stringifyDocument.stringifyDocument(this, options);
		}
	};
}));
// node_modules/yaml/dist/errors.js
var require_errors = /* @__PURE__ */ __commonJSMin(((exports) => {
	var YAMLError = class extends Error {
		constructor(name, pos, code, message) {
			super();
			this.name = name;
			this.code = code;
			this.message = message;
			this.pos = pos;
		}
	};
	var YAMLParseError = class extends YAMLError {
		constructor(pos, code, message) {
			super("YAMLParseError", pos, code, message);
		}
	};
	var YAMLWarning = class extends YAMLError {
		constructor(pos, code, message) {
			super("YAMLWarning", pos, code, message);
		}
	};
	const prettifyError = (src, lc) => (error) => {
		if (error.pos[0] === -1) return;
		error.linePos = error.pos.map((pos) => lc.linePos(pos));
		const { line, col } = error.linePos[0];
		error.message += ` at line ${line}, column ${col}`;
		let ci = col - 1;
		let lineStr = src.substring(lc.lineStarts[line - 1], lc.lineStarts[line]).replace(/[\n\r]+$/, "");
		if (ci >= 60 && lineStr.length > 80) {
			const trimStart = Math.min(ci - 39, lineStr.length - 79);
			lineStr = "…" + lineStr.substring(trimStart);
			ci -= trimStart - 1;
		}
		if (lineStr.length > 80) lineStr = lineStr.substring(0, 79) + "…";
		if (line > 1 && /^ *$/.test(lineStr.substring(0, ci))) {
			let prev = src.substring(lc.lineStarts[line - 2], lc.lineStarts[line - 1]);
			if (prev.length > 80) prev = prev.substring(0, 79) + "…\n";
			lineStr = prev + lineStr;
		}
		if (/[^ ]/.test(lineStr)) {
			let count = 1;
			const end = error.linePos[1];
			if (end?.line === line && end.col > col) count = Math.max(1, Math.min(end.col - col, 80 - ci));
			const pointer = " ".repeat(ci) + "^".repeat(count);
			error.message += `:\n\n${lineStr}\n${pointer}\n`;
		}
	};
	exports.YAMLError = YAMLError;
	exports.YAMLParseError = YAMLParseError;
	exports.YAMLWarning = YAMLWarning;
	exports.prettifyError = prettifyError;
}));
// node_modules/yaml/dist/compose/resolve-props.js
var require_resolve_props = /* @__PURE__ */ __commonJSMin(((exports) => {
	function resolveProps(tokens, { flow, indicator, next, offset, onError, parentIndent, startOnNewline }) {
		let spaceBefore = false;
		let atNewline = startOnNewline;
		let hasSpace = startOnNewline;
		let comment = "";
		let commentSep = "";
		let hasNewline = false;
		let reqSpace = false;
		let tab = null;
		let anchor = null;
		let tag = null;
		let newlineAfterProp = null;
		let comma = null;
		let found = null;
		let start = null;
		for (const token of tokens) {
			if (reqSpace) {
				if (token.type !== "space" && token.type !== "newline" && token.type !== "comma") onError(token.offset, "MISSING_CHAR", "Tags and anchors must be separated from the next token by white space");
				reqSpace = false;
			}
			if (tab) {
				if (atNewline && token.type !== "comment" && token.type !== "newline") onError(tab, "TAB_AS_INDENT", "Tabs are not allowed as indentation");
				tab = null;
			}
			switch (token.type) {
				case "space":
					if (!flow && (indicator !== "doc-start" || next?.type !== "flow-collection") && token.source.includes("	")) tab = token;
					hasSpace = true;
					break;
				case "comment": {
					if (!hasSpace) onError(token, "MISSING_CHAR", "Comments must be separated from other tokens by white space characters");
					const cb = token.source.substring(1) || " ";
					if (!comment) comment = cb;
					else comment += commentSep + cb;
					commentSep = "";
					atNewline = false;
					break;
				}
				case "newline":
					if (atNewline) {
						if (comment) comment += token.source;
						else if (!found || indicator !== "seq-item-ind") spaceBefore = true;
					} else commentSep += token.source;
					atNewline = true;
					hasNewline = true;
					if (anchor || tag) newlineAfterProp = token;
					hasSpace = true;
					break;
				case "anchor":
					if (anchor) onError(token, "MULTIPLE_ANCHORS", "A node can have at most one anchor");
					if (token.source.endsWith(":")) onError(token.offset + token.source.length - 1, "BAD_ALIAS", "Anchor ending in : is ambiguous", true);
					anchor = token;
					start ?? (start = token.offset);
					atNewline = false;
					hasSpace = false;
					reqSpace = true;
					break;
				case "tag":
					if (tag) onError(token, "MULTIPLE_TAGS", "A node can have at most one tag");
					tag = token;
					start ?? (start = token.offset);
					atNewline = false;
					hasSpace = false;
					reqSpace = true;
					break;
				case indicator:
					if (anchor || tag) onError(token, "BAD_PROP_ORDER", `Anchors and tags must be after the ${token.source} indicator`);
					if (found) onError(token, "UNEXPECTED_TOKEN", `Unexpected ${token.source} in ${flow ?? "collection"}`);
					found = token;
					atNewline = indicator === "seq-item-ind" || indicator === "explicit-key-ind";
					hasSpace = false;
					break;
				case "comma": if (flow) {
					if (comma) onError(token, "UNEXPECTED_TOKEN", `Unexpected , in ${flow}`);
					comma = token;
					atNewline = false;
					hasSpace = false;
					break;
				}
				default:
					onError(token, "UNEXPECTED_TOKEN", `Unexpected ${token.type} token`);
					atNewline = false;
					hasSpace = false;
			}
		}
		const last = tokens[tokens.length - 1];
		const end = last ? last.offset + last.source.length : offset;
		if (reqSpace && next && next.type !== "space" && next.type !== "newline" && next.type !== "comma" && (next.type !== "scalar" || next.source !== "")) onError(next.offset, "MISSING_CHAR", "Tags and anchors must be separated from the next token by white space");
		if (tab && (atNewline && tab.indent <= parentIndent || next?.type === "block-map" || next?.type === "block-seq")) onError(tab, "TAB_AS_INDENT", "Tabs are not allowed as indentation");
		return {
			comma,
			found,
			spaceBefore,
			comment,
			hasNewline,
			anchor,
			tag,
			newlineAfterProp,
			end,
			start: start ?? end
		};
	}
	exports.resolveProps = resolveProps;
}));
// node_modules/yaml/dist/compose/util-contains-newline.js
var require_util_contains_newline = /* @__PURE__ */ __commonJSMin(((exports) => {
	function containsNewline(key) {
		if (!key) return null;
		switch (key.type) {
			case "alias":
			case "scalar":
			case "double-quoted-scalar":
			case "single-quoted-scalar":
				if (key.source.includes("\n")) return true;
				if (key.end) {
					for (const st of key.end) if (st.type === "newline") return true;
				}
				return false;
			case "flow-collection":
				for (const it of key.items) {
					for (const st of it.start) if (st.type === "newline") return true;
					if (it.sep) {
						for (const st of it.sep) if (st.type === "newline") return true;
					}
					if (containsNewline(it.key) || containsNewline(it.value)) return true;
				}
				return false;
			default: return true;
		}
	}
	exports.containsNewline = containsNewline;
}));
// node_modules/yaml/dist/compose/util-flow-indent-check.js
var require_util_flow_indent_check = /* @__PURE__ */ __commonJSMin(((exports) => {
	var utilContainsNewline = require_util_contains_newline();
	function flowIndentCheck(indent, fc, onError) {
		if (fc?.type === "flow-collection") {
			const end = fc.end[0];
			if (end.indent === indent && (end.source === "]" || end.source === "}") && utilContainsNewline.containsNewline(fc)) onError(end, "BAD_INDENT", "Flow end indicator should be more indented than parent", true);
		}
	}
	exports.flowIndentCheck = flowIndentCheck;
}));
// node_modules/yaml/dist/compose/util-map-includes.js
var require_util_map_includes = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	function mapIncludes(ctx, items, search) {
		const { uniqueKeys } = ctx.options;
		if (uniqueKeys === false) return false;
		const isEqual = typeof uniqueKeys === "function" ? uniqueKeys : (a, b) => a === b || identity.isScalar(a) && identity.isScalar(b) && a.value === b.value;
		return items.some((pair) => isEqual(pair.key, search));
	}
	exports.mapIncludes = mapIncludes;
}));
// node_modules/yaml/dist/compose/resolve-block-map.js
var require_resolve_block_map = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Pair = require_Pair();
	var YAMLMap = require_YAMLMap();
	var resolveProps = require_resolve_props();
	var utilContainsNewline = require_util_contains_newline();
	var utilFlowIndentCheck = require_util_flow_indent_check();
	var utilMapIncludes = require_util_map_includes();
	const startColMsg = "All mapping items must start at the same column";
	function resolveBlockMap({ composeNode, composeEmptyNode }, ctx, bm, onError, tag) {
		const map = new ((tag?.nodeClass) ?? YAMLMap.YAMLMap)(ctx.schema);
		if (ctx.atRoot) ctx.atRoot = false;
		let offset = bm.offset;
		let commentEnd = null;
		for (const collItem of bm.items) {
			const { start, key, sep, value } = collItem;
			const keyProps = resolveProps.resolveProps(start, {
				indicator: "explicit-key-ind",
				next: key ?? sep?.[0],
				offset,
				onError,
				parentIndent: bm.indent,
				startOnNewline: true
			});
			const implicitKey = !keyProps.found;
			if (implicitKey) {
				if (key) {
					if (key.type === "block-seq") onError(offset, "BLOCK_AS_IMPLICIT_KEY", "A block sequence may not be used as an implicit map key");
					else if ("indent" in key && key.indent !== bm.indent) onError(offset, "BAD_INDENT", startColMsg);
				}
				if (!keyProps.anchor && !keyProps.tag && !sep) {
					commentEnd = keyProps.end;
					if (keyProps.comment) {
						if (map.comment) map.comment += "\n" + keyProps.comment;
						else map.comment = keyProps.comment;
					}
					continue;
				}
				if (keyProps.newlineAfterProp || utilContainsNewline.containsNewline(key)) onError(key ?? start[start.length - 1], "MULTILINE_IMPLICIT_KEY", "Implicit keys need to be on a single line");
			} else if (keyProps.found?.indent !== bm.indent) onError(offset, "BAD_INDENT", startColMsg);
			ctx.atKey = true;
			const keyStart = keyProps.end;
			const keyNode = key ? composeNode(ctx, key, keyProps, onError) : composeEmptyNode(ctx, keyStart, start, null, keyProps, onError);
			if (ctx.schema.compat) utilFlowIndentCheck.flowIndentCheck(bm.indent, key, onError);
			ctx.atKey = false;
			if (utilMapIncludes.mapIncludes(ctx, map.items, keyNode)) onError(keyStart, "DUPLICATE_KEY", "Map keys must be unique");
			const valueProps = resolveProps.resolveProps(sep ?? [], {
				indicator: "map-value-ind",
				next: value,
				offset: keyNode.range[2],
				onError,
				parentIndent: bm.indent,
				startOnNewline: !key || key.type === "block-scalar"
			});
			offset = valueProps.end;
			if (valueProps.found) {
				if (implicitKey) {
					if (value?.type === "block-map" && !valueProps.hasNewline) onError(offset, "BLOCK_AS_IMPLICIT_KEY", "Nested mappings are not allowed in compact mappings");
					if (ctx.options.strict && keyProps.start < valueProps.found.offset - 1024) onError(keyNode.range, "KEY_OVER_1024_CHARS", "The : indicator must be at most 1024 chars after the start of an implicit block mapping key");
				}
				const valueNode = value ? composeNode(ctx, value, valueProps, onError) : composeEmptyNode(ctx, offset, sep, null, valueProps, onError);
				if (ctx.schema.compat) utilFlowIndentCheck.flowIndentCheck(bm.indent, value, onError);
				offset = valueNode.range[2];
				const pair = new Pair.Pair(keyNode, valueNode);
				if (ctx.options.keepSourceTokens) pair.srcToken = collItem;
				map.items.push(pair);
			} else {
				if (implicitKey) onError(keyNode.range, "MISSING_CHAR", "Implicit map keys need to be followed by map values");
				if (valueProps.comment) {
					if (keyNode.comment) keyNode.comment += "\n" + valueProps.comment;
					else keyNode.comment = valueProps.comment;
				}
				const pair = new Pair.Pair(keyNode);
				if (ctx.options.keepSourceTokens) pair.srcToken = collItem;
				map.items.push(pair);
			}
		}
		if (commentEnd && commentEnd < offset) onError(commentEnd, "IMPOSSIBLE", "Map comment with trailing content");
		map.range = [
			bm.offset,
			offset,
			commentEnd ?? offset
		];
		return map;
	}
	exports.resolveBlockMap = resolveBlockMap;
}));
// node_modules/yaml/dist/compose/resolve-block-seq.js
var require_resolve_block_seq = /* @__PURE__ */ __commonJSMin(((exports) => {
	var YAMLSeq = require_YAMLSeq();
	var resolveProps = require_resolve_props();
	var utilFlowIndentCheck = require_util_flow_indent_check();
	function resolveBlockSeq({ composeNode, composeEmptyNode }, ctx, bs, onError, tag) {
		const seq = new ((tag?.nodeClass) ?? YAMLSeq.YAMLSeq)(ctx.schema);
		if (ctx.atRoot) ctx.atRoot = false;
		if (ctx.atKey) ctx.atKey = false;
		let offset = bs.offset;
		let commentEnd = null;
		for (const { start, value } of bs.items) {
			const props = resolveProps.resolveProps(start, {
				indicator: "seq-item-ind",
				next: value,
				offset,
				onError,
				parentIndent: bs.indent,
				startOnNewline: true
			});
			if (!props.found) {
				if (props.anchor || props.tag || value) {
					if (value?.type === "block-seq") onError(props.end, "BAD_INDENT", "All sequence items must start at the same column");
					else onError(offset, "MISSING_CHAR", "Sequence item without - indicator");
				} else {
					commentEnd = props.end;
					if (props.comment) seq.comment = props.comment;
					continue;
				}
			}
			const node = value ? composeNode(ctx, value, props, onError) : composeEmptyNode(ctx, props.end, start, null, props, onError);
			if (ctx.schema.compat) utilFlowIndentCheck.flowIndentCheck(bs.indent, value, onError);
			offset = node.range[2];
			seq.items.push(node);
		}
		seq.range = [
			bs.offset,
			offset,
			commentEnd ?? offset
		];
		return seq;
	}
	exports.resolveBlockSeq = resolveBlockSeq;
}));
// node_modules/yaml/dist/compose/resolve-end.js
var require_resolve_end = /* @__PURE__ */ __commonJSMin(((exports) => {
	function resolveEnd(end, offset, reqSpace, onError) {
		let comment = "";
		if (end) {
			let hasSpace = false;
			let sep = "";
			for (const token of end) {
				const { source, type } = token;
				switch (type) {
					case "space":
						hasSpace = true;
						break;
					case "comment": {
						if (reqSpace && !hasSpace) onError(token, "MISSING_CHAR", "Comments must be separated from other tokens by white space characters");
						const cb = source.substring(1) || " ";
						if (!comment) comment = cb;
						else comment += sep + cb;
						sep = "";
						break;
					}
					case "newline":
						if (comment) sep += source;
						hasSpace = true;
						break;
					default: onError(token, "UNEXPECTED_TOKEN", `Unexpected ${type} at node end`);
				}
				offset += source.length;
			}
		}
		return {
			comment,
			offset
		};
	}
	exports.resolveEnd = resolveEnd;
}));
// node_modules/yaml/dist/compose/resolve-flow-collection.js
var require_resolve_flow_collection = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var Pair = require_Pair();
	var YAMLMap = require_YAMLMap();
	var YAMLSeq = require_YAMLSeq();
	var resolveEnd = require_resolve_end();
	var resolveProps = require_resolve_props();
	var utilContainsNewline = require_util_contains_newline();
	var utilMapIncludes = require_util_map_includes();
	const blockMsg = "Block collections are not allowed within flow collections";
	const isBlock = (token) => token && (token.type === "block-map" || token.type === "block-seq");
	function resolveFlowCollection({ composeNode, composeEmptyNode }, ctx, fc, onError, tag) {
		const isMap = fc.start.source === "{";
		const fcName = isMap ? "flow map" : "flow sequence";
		const coll = new ((tag?.nodeClass) ?? (isMap ? YAMLMap.YAMLMap : YAMLSeq.YAMLSeq))(ctx.schema);
		coll.flow = true;
		const atRoot = ctx.atRoot;
		if (atRoot) ctx.atRoot = false;
		if (ctx.atKey) ctx.atKey = false;
		let offset = fc.offset + fc.start.source.length;
		for (let i = 0; i < fc.items.length; ++i) {
			const collItem = fc.items[i];
			const { start, key, sep, value } = collItem;
			const props = resolveProps.resolveProps(start, {
				flow: fcName,
				indicator: "explicit-key-ind",
				next: key ?? sep?.[0],
				offset,
				onError,
				parentIndent: fc.indent,
				startOnNewline: false
			});
			if (!props.found) {
				if (!props.anchor && !props.tag && !sep && !value) {
					if (i === 0 && props.comma) onError(props.comma, "UNEXPECTED_TOKEN", `Unexpected , in ${fcName}`);
					else if (i < fc.items.length - 1) onError(props.start, "UNEXPECTED_TOKEN", `Unexpected empty item in ${fcName}`);
					if (props.comment) {
						if (coll.comment) coll.comment += "\n" + props.comment;
						else coll.comment = props.comment;
					}
					offset = props.end;
					continue;
				}
				if (!isMap && ctx.options.strict && utilContainsNewline.containsNewline(key)) onError(key, "MULTILINE_IMPLICIT_KEY", "Implicit keys of flow sequence pairs need to be on a single line");
			}
			if (i === 0) {
				if (props.comma) onError(props.comma, "UNEXPECTED_TOKEN", `Unexpected , in ${fcName}`);
			} else {
				if (!props.comma) onError(props.start, "MISSING_CHAR", `Missing , between ${fcName} items`);
				if (props.comment) {
					let prevItemComment = "";
					loop: for (const st of start) switch (st.type) {
						case "comma":
						case "space": break;
						case "comment":
							prevItemComment = st.source.substring(1);
							break loop;
						default: break loop;
					}
					if (prevItemComment) {
						let prev = coll.items[coll.items.length - 1];
						if (identity.isPair(prev)) prev = prev.value ?? prev.key;
						if (prev.comment) prev.comment += "\n" + prevItemComment;
						else prev.comment = prevItemComment;
						props.comment = props.comment.substring(prevItemComment.length + 1);
					}
				}
			}
			if (!isMap && !sep && !props.found) {
				const valueNode = value ? composeNode(ctx, value, props, onError) : composeEmptyNode(ctx, props.end, sep, null, props, onError);
				coll.items.push(valueNode);
				offset = valueNode.range[2];
				if (isBlock(value)) onError(valueNode.range, "BLOCK_IN_FLOW", blockMsg);
			} else {
				ctx.atKey = true;
				const keyStart = props.end;
				const keyNode = key ? composeNode(ctx, key, props, onError) : composeEmptyNode(ctx, keyStart, start, null, props, onError);
				if (isBlock(key)) onError(keyNode.range, "BLOCK_IN_FLOW", blockMsg);
				ctx.atKey = false;
				const valueProps = resolveProps.resolveProps(sep ?? [], {
					flow: fcName,
					indicator: "map-value-ind",
					next: value,
					offset: keyNode.range[2],
					onError,
					parentIndent: fc.indent,
					startOnNewline: false
				});
				if (valueProps.found) {
					if (!isMap && !props.found && ctx.options.strict) {
						if (sep) for (const st of sep) {
							if (st === valueProps.found) break;
							if (st.type === "newline") {
								onError(st, "MULTILINE_IMPLICIT_KEY", "Implicit keys of flow sequence pairs need to be on a single line");
								break;
							}
						}
						if (props.start < valueProps.found.offset - 1024) onError(valueProps.found, "KEY_OVER_1024_CHARS", "The : indicator must be at most 1024 chars after the start of an implicit flow sequence key");
					}
				} else if (value) {
					if ("source" in value && value.source?.[0] === ":") onError(value, "MISSING_CHAR", `Missing space after : in ${fcName}`);
					else onError(valueProps.start, "MISSING_CHAR", `Missing , or : between ${fcName} items`);
				}
				const valueNode = value ? composeNode(ctx, value, valueProps, onError) : valueProps.found ? composeEmptyNode(ctx, valueProps.end, sep, null, valueProps, onError) : null;
				if (valueNode) {
					if (isBlock(value)) onError(valueNode.range, "BLOCK_IN_FLOW", blockMsg);
				} else if (valueProps.comment) {
					if (keyNode.comment) keyNode.comment += "\n" + valueProps.comment;
					else keyNode.comment = valueProps.comment;
				}
				const pair = new Pair.Pair(keyNode, valueNode);
				if (ctx.options.keepSourceTokens) pair.srcToken = collItem;
				if (isMap) {
					const map = coll;
					if (utilMapIncludes.mapIncludes(ctx, map.items, keyNode)) onError(keyStart, "DUPLICATE_KEY", "Map keys must be unique");
					map.items.push(pair);
				} else {
					const map = new YAMLMap.YAMLMap(ctx.schema);
					map.flow = true;
					map.items.push(pair);
					const endRange = (valueNode ?? keyNode).range;
					map.range = [
						keyNode.range[0],
						endRange[1],
						endRange[2]
					];
					coll.items.push(map);
				}
				offset = valueNode ? valueNode.range[2] : valueProps.end;
			}
		}
		const expectedEnd = isMap ? "}" : "]";
		const [ce, ...ee] = fc.end;
		let cePos = offset;
		if (ce?.source === expectedEnd) cePos = ce.offset + ce.source.length;
		else {
			const name = fcName[0].toUpperCase() + fcName.substring(1);
			const msg = atRoot ? `${name} must end with a ${expectedEnd}` : `${name} in block collection must be sufficiently indented and end with a ${expectedEnd}`;
			onError(offset, atRoot ? "MISSING_CHAR" : "BAD_INDENT", msg);
			if (ce && ce.source.length !== 1) ee.unshift(ce);
		}
		if (ee.length > 0) {
			const end = resolveEnd.resolveEnd(ee, cePos, ctx.options.strict, onError);
			if (end.comment) {
				if (coll.comment) coll.comment += "\n" + end.comment;
				else coll.comment = end.comment;
			}
			coll.range = [
				fc.offset,
				cePos,
				end.offset
			];
		} else coll.range = [
			fc.offset,
			cePos,
			cePos
		];
		return coll;
	}
	exports.resolveFlowCollection = resolveFlowCollection;
}));
// node_modules/yaml/dist/compose/compose-collection.js
var require_compose_collection = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var Scalar = require_Scalar();
	var YAMLMap = require_YAMLMap();
	var YAMLSeq = require_YAMLSeq();
	var resolveBlockMap = require_resolve_block_map();
	var resolveBlockSeq = require_resolve_block_seq();
	var resolveFlowCollection = require_resolve_flow_collection();
	function resolveCollection(CN, ctx, token, onError, tagName, tag) {
		const coll = token.type === "block-map" ? resolveBlockMap.resolveBlockMap(CN, ctx, token, onError, tag) : token.type === "block-seq" ? resolveBlockSeq.resolveBlockSeq(CN, ctx, token, onError, tag) : resolveFlowCollection.resolveFlowCollection(CN, ctx, token, onError, tag);
		const Coll = coll.constructor;
		if (tagName === "!" || tagName === Coll.tagName) {
			coll.tag = Coll.tagName;
			return coll;
		}
		if (tagName) coll.tag = tagName;
		return coll;
	}
	function composeCollection(CN, ctx, token, props, onError) {
		const tagToken = props.tag;
		const tagName = !tagToken ? null : ctx.directives.tagName(tagToken.source, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg));
		if (token.type === "block-seq") {
			const { anchor, newlineAfterProp: nl } = props;
			const lastProp = anchor && tagToken ? anchor.offset > tagToken.offset ? anchor : tagToken : anchor ?? tagToken;
			if (lastProp && (!nl || nl.offset < lastProp.offset)) onError(lastProp, "MISSING_CHAR", "Missing newline after block sequence props");
		}
		const expType = token.type === "block-map" ? "map" : token.type === "block-seq" ? "seq" : token.start.source === "{" ? "map" : "seq";
		if (!tagToken || !tagName || tagName === "!" || tagName === YAMLMap.YAMLMap.tagName && expType === "map" || tagName === YAMLSeq.YAMLSeq.tagName && expType === "seq") return resolveCollection(CN, ctx, token, onError, tagName);
		let tag = ctx.schema.tags.find((t) => t.tag === tagName && t.collection === expType);
		if (!tag) {
			const kt = ctx.schema.knownTags[tagName];
			if (kt?.collection === expType) {
				ctx.schema.tags.push(Object.assign({}, kt, { default: false }));
				tag = kt;
			} else {
				if (kt) onError(tagToken, "BAD_COLLECTION_TYPE", `${kt.tag} used for ${expType} collection, but expects ${kt.collection ?? "scalar"}`, true);
				else onError(tagToken, "TAG_RESOLVE_FAILED", `Unresolved tag: ${tagName}`, true);
				return resolveCollection(CN, ctx, token, onError, tagName);
			}
		}
		const coll = resolveCollection(CN, ctx, token, onError, tagName, tag);
		const res = tag.resolve?.(coll, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg), ctx.options) ?? coll;
		const node = identity.isNode(res) ? res : new Scalar.Scalar(res);
		node.range = coll.range;
		node.tag = tagName;
		if (tag?.format) node.format = tag.format;
		return node;
	}
	exports.composeCollection = composeCollection;
}));
// node_modules/yaml/dist/compose/resolve-block-scalar.js
var require_resolve_block_scalar = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Scalar = require_Scalar();
	function resolveBlockScalar(ctx, scalar, onError) {
		const start = scalar.offset;
		const header = parseBlockScalarHeader(scalar, ctx.options.strict, onError);
		if (!header) return {
			value: "",
			type: null,
			comment: "",
			range: [
				start,
				start,
				start
			]
		};
		const type = header.mode === ">" ? Scalar.Scalar.BLOCK_FOLDED : Scalar.Scalar.BLOCK_LITERAL;
		const lines = scalar.source ? splitLines(scalar.source) : [];
		let chompStart = lines.length;
		for (let i = lines.length - 1; i >= 0; --i) {
			const content = lines[i][1];
			if (content === "" || content === "\r") chompStart = i;
			else break;
		}
		if (chompStart === 0) {
			const value = header.chomp === "+" && lines.length > 0 ? "\n".repeat(Math.max(1, lines.length - 1)) : "";
			let end = start + header.length;
			if (scalar.source) end += scalar.source.length;
			return {
				value,
				type,
				comment: header.comment,
				range: [
					start,
					end,
					end
				]
			};
		}
		let trimIndent = scalar.indent + header.indent;
		let offset = scalar.offset + header.length;
		let contentStart = 0;
		for (let i = 0; i < chompStart; ++i) {
			const [indent, content] = lines[i];
			if (content === "" || content === "\r") {
				if (header.indent === 0 && indent.length > trimIndent) trimIndent = indent.length;
			} else {
				if (indent.length < trimIndent) onError(offset + indent.length, "MISSING_CHAR", "Block scalars with more-indented leading empty lines must use an explicit indentation indicator");
				if (header.indent === 0) trimIndent = indent.length;
				contentStart = i;
				if (trimIndent === 0 && !ctx.atRoot) onError(offset, "BAD_INDENT", "Block scalar values in collections must be indented");
				break;
			}
			offset += indent.length + content.length + 1;
		}
		for (let i = lines.length - 1; i >= chompStart; --i) if (lines[i][0].length > trimIndent) chompStart = i + 1;
		let value = "";
		let sep = "";
		let prevMoreIndented = false;
		for (let i = 0; i < contentStart; ++i) value += lines[i][0].slice(trimIndent) + "\n";
		for (let i = contentStart; i < chompStart; ++i) {
			let [indent, content] = lines[i];
			offset += indent.length + content.length + 1;
			const crlf = content[content.length - 1] === "\r";
			if (crlf) content = content.slice(0, -1);
			/* istanbul ignore if already caught in lexer */
			if (content && indent.length < trimIndent) {
				const message = `Block scalar lines must not be less indented than their ${header.indent ? "explicit indentation indicator" : "first line"}`;
				onError(offset - content.length - (crlf ? 2 : 1), "BAD_INDENT", message);
				indent = "";
			}
			if (type === Scalar.Scalar.BLOCK_LITERAL) {
				value += sep + indent.slice(trimIndent) + content;
				sep = "\n";
			} else if (indent.length > trimIndent || content[0] === "	") {
				if (sep === " ") sep = "\n";
				else if (!prevMoreIndented && sep === "\n") sep = "\n\n";
				value += sep + indent.slice(trimIndent) + content;
				sep = "\n";
				prevMoreIndented = true;
			} else if (content === "") {
				if (sep === "\n") value += "\n";
				else sep = "\n";
			} else {
				value += sep + content;
				sep = " ";
				prevMoreIndented = false;
			}
		}
		switch (header.chomp) {
			case "-": break;
			case "+":
				for (let i = chompStart; i < lines.length; ++i) value += "\n" + lines[i][0].slice(trimIndent);
				if (value[value.length - 1] !== "\n") value += "\n";
				break;
			default: value += "\n";
		}
		const end = start + header.length + scalar.source.length;
		return {
			value,
			type,
			comment: header.comment,
			range: [
				start,
				end,
				end
			]
		};
	}
	function parseBlockScalarHeader({ offset, props }, strict, onError) {
		/* istanbul ignore if should not happen */
		if (props[0].type !== "block-scalar-header") {
			onError(props[0], "IMPOSSIBLE", "Block scalar header not found");
			return null;
		}
		const { source } = props[0];
		const mode = source[0];
		let indent = 0;
		let chomp = "";
		let error = -1;
		for (let i = 1; i < source.length; ++i) {
			const ch = source[i];
			if (!chomp && (ch === "-" || ch === "+")) chomp = ch;
			else {
				const n = Number(ch);
				if (!indent && n) indent = n;
				else if (error === -1) error = offset + i;
			}
		}
		if (error !== -1) onError(error, "UNEXPECTED_TOKEN", `Block scalar header includes extra characters: ${source}`);
		let hasSpace = false;
		let comment = "";
		let length = source.length;
		for (let i = 1; i < props.length; ++i) {
			const token = props[i];
			switch (token.type) {
				case "space": hasSpace = true;
				case "newline":
					length += token.source.length;
					break;
				case "comment":
					if (strict && !hasSpace) onError(token, "MISSING_CHAR", "Comments must be separated from other tokens by white space characters");
					length += token.source.length;
					comment = token.source.substring(1);
					break;
				case "error":
					onError(token, "UNEXPECTED_TOKEN", token.message);
					length += token.source.length;
					break;
				/* istanbul ignore next should not happen */
				default: {
					onError(token, "UNEXPECTED_TOKEN", `Unexpected token in block scalar header: ${token.type}`);
					const ts = token.source;
					if (ts && typeof ts === "string") length += ts.length;
				}
			}
		}
		return {
			mode,
			indent,
			chomp,
			comment,
			length
		};
	}
	/** @returns Array of lines split up as `[indent, content]` */
	function splitLines(source) {
		const split = source.split(/\n( *)/);
		const first = split[0];
		const m = first.match(/^( *)/);
		const lines = [m?.[1] ? [m[1], first.slice(m[1].length)] : ["", first]];
		for (let i = 1; i < split.length; i += 2) lines.push([split[i], split[i + 1]]);
		return lines;
	}
	exports.resolveBlockScalar = resolveBlockScalar;
}));
// node_modules/yaml/dist/compose/resolve-flow-scalar.js
var require_resolve_flow_scalar = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Scalar = require_Scalar();
	var resolveEnd = require_resolve_end();
	function resolveFlowScalar(scalar, strict, onError) {
		const { offset, type, source, end } = scalar;
		let _type;
		let value;
		const _onError = (rel, code, msg) => onError(offset + rel, code, msg);
		switch (type) {
			case "scalar":
				_type = Scalar.Scalar.PLAIN;
				value = plainValue(source, _onError);
				break;
			case "single-quoted-scalar":
				_type = Scalar.Scalar.QUOTE_SINGLE;
				value = singleQuotedValue(source, _onError);
				break;
			case "double-quoted-scalar":
				_type = Scalar.Scalar.QUOTE_DOUBLE;
				value = doubleQuotedValue(source, _onError);
				break;
			/* istanbul ignore next should not happen */
			default:
				onError(scalar, "UNEXPECTED_TOKEN", `Expected a flow scalar value, but found: ${type}`);
				return {
					value: "",
					type: null,
					comment: "",
					range: [
						offset,
						offset + source.length,
						offset + source.length
					]
				};
		}
		const valueEnd = offset + source.length;
		const re = resolveEnd.resolveEnd(end, valueEnd, strict, onError);
		return {
			value,
			type: _type,
			comment: re.comment,
			range: [
				offset,
				valueEnd,
				re.offset
			]
		};
	}
	function plainValue(source, onError) {
		let badChar = "";
		switch (source[0]) {
			/* istanbul ignore next should not happen */
			case "	":
				badChar = "a tab character";
				break;
			case ",":
				badChar = "flow indicator character ,";
				break;
			case "%":
				badChar = "directive indicator character %";
				break;
			case "|":
			case ">":
				badChar = `block scalar indicator ${source[0]}`;
				break;
			case "@":
			case "`": badChar = `reserved character ${source[0]}`;
		}
		if (badChar) onError(0, "BAD_SCALAR_START", `Plain value cannot start with ${badChar}`);
		return unfoldLines(source);
	}
	function singleQuotedValue(source, onError) {
		if (source[source.length - 1] !== "'" || source.length === 1) onError(source.length, "MISSING_CHAR", "Missing closing 'quote");
		return unfoldLines(source.slice(1, -1)).replace(/''/g, "'");
	}
	function unfoldLines(source) {
		const line = /(.*?)\r?\n/sy;
		let match = line.exec(source);
		if (!match) return source;
		/**
		* The negative lookbehinds in these RegExps are to
		* prevent causing a polynomial search time in certain cases.
		*
		* The try-catch is for Safari < 16.4 and other old browsers:
		* https://caniuse.com/js-regexp-lookbehind
		*/
		let trimEnd, trimBoth;
		try {
			trimEnd = new RegExp("(?<![ 	])[ 	]+$");
			trimBoth = new RegExp("^[ 	]+|(?<![ 	])[ 	]+$", "g");
		} catch {
			trimEnd = /[ \t]+$/;
			trimBoth = /^[ \t]+|[ \t]+$/g;
		}
		let res = match[1].replace(trimEnd, "");
		let sep = " ";
		let pos = line.lastIndex;
		while (match = line.exec(source)) {
			const lm = match[1].replace(trimBoth, "");
			if (lm === "") {
				if (sep === "\n") res += sep;
				else sep = "\n";
			} else {
				res += sep + lm;
				sep = " ";
			}
			pos = line.lastIndex;
		}
		const last = /[ \t]*(.*)/sy;
		last.lastIndex = pos;
		match = last.exec(source);
		return res + sep + (match?.[1] ?? "");
	}
	function doubleQuotedValue(source, onError) {
		let res = "";
		for (let i = 1; i < source.length - 1; ++i) {
			const ch = source[i];
			if (ch === "\r" && source[i + 1] === "\n") continue;
			if (ch === "\n") {
				const { fold, offset } = foldNewline(source, i);
				res += fold;
				i = offset;
			} else if (ch === "\\") {
				let next = source[++i];
				const cc = escapeCodes[next];
				if (cc) res += cc;
				else if (next === "\n") {
					next = source[i + 1];
					while (next === " " || next === "	") next = source[++i + 1];
				} else if (next === "\r" && source[i + 1] === "\n") {
					next = source[++i + 1];
					while (next === " " || next === "	") next = source[++i + 1];
				} else if (next === "x" || next === "u" || next === "U") {
					const length = next === "x" ? 2 : next === "u" ? 4 : 8;
					res += parseCharCode(source, i + 1, length, onError);
					i += length;
				} else {
					const raw = source.substr(i - 1, 2);
					onError(i - 1, "BAD_DQ_ESCAPE", `Invalid escape sequence ${raw}`);
					res += raw;
				}
			} else if (ch === " " || ch === "	") {
				const wsStart = i;
				let next = source[i + 1];
				while (next === " " || next === "	") next = source[++i + 1];
				if (next !== "\n" && !(next === "\r" && source[i + 2] === "\n")) res += i > wsStart ? source.slice(wsStart, i + 1) : ch;
			} else res += ch;
		}
		if (source[source.length - 1] !== "\"" || source.length === 1) onError(source.length, "MISSING_CHAR", "Missing closing \"quote");
		return res;
	}
	/**
	* Fold a single newline into a space, multiple newlines to N - 1 newlines.
	* Presumes `source[offset] === '\n'`
	*/
	function foldNewline(source, offset) {
		let fold = "";
		let ch = source[offset + 1];
		while (ch === " " || ch === "	" || ch === "\n" || ch === "\r") {
			if (ch === "\r" && source[offset + 2] !== "\n") break;
			if (ch === "\n") fold += "\n";
			offset += 1;
			ch = source[offset + 1];
		}
		if (!fold) fold = " ";
		return {
			fold,
			offset
		};
	}
	const escapeCodes = {
		"0": "\0",
		a: "\x07",
		b: "\b",
		e: "\x1B",
		f: "\f",
		n: "\n",
		r: "\r",
		t: "	",
		v: "\v",
		N: "",
		_: "\xA0",
		L: "\u2028",
		P: "\u2029",
		" ": " ",
		"\"": "\"",
		"/": "/",
		"\\": "\\",
		"	": "	"
	};
	function parseCharCode(source, offset, length, onError) {
		const cc = source.substr(offset, length);
		const code = cc.length === length && /^[0-9a-fA-F]+$/.test(cc) ? parseInt(cc, 16) : NaN;
		try {
			return String.fromCodePoint(code);
		} catch {
			const raw = source.substr(offset - 2, length + 2);
			onError(offset - 2, "BAD_DQ_ESCAPE", `Invalid escape sequence ${raw}`);
			return raw;
		}
	}
	exports.resolveFlowScalar = resolveFlowScalar;
}));
// node_modules/yaml/dist/compose/compose-scalar.js
var require_compose_scalar = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var Scalar = require_Scalar();
	var resolveBlockScalar = require_resolve_block_scalar();
	var resolveFlowScalar = require_resolve_flow_scalar();
	function composeScalar(ctx, token, tagToken, onError) {
		const { value, type, comment, range } = token.type === "block-scalar" ? resolveBlockScalar.resolveBlockScalar(ctx, token, onError) : resolveFlowScalar.resolveFlowScalar(token, ctx.options.strict, onError);
		const tagName = tagToken ? ctx.directives.tagName(tagToken.source, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg)) : null;
		let tag;
		if (ctx.options.stringKeys && ctx.atKey) tag = ctx.schema[identity.SCALAR];
		else if (tagName) tag = findScalarTagByName(ctx.schema, value, tagName, tagToken, onError);
		else if (token.type === "scalar") tag = findScalarTagByTest(ctx, value, token, onError);
		else tag = ctx.schema[identity.SCALAR];
		let scalar;
		try {
			const res = tag.resolve(value, (msg) => onError(tagToken ?? token, "TAG_RESOLVE_FAILED", msg), ctx.options);
			scalar = identity.isScalar(res) ? res : new Scalar.Scalar(res);
		} catch (error) {
			const msg = error instanceof Error ? error.message : String(error);
			onError(tagToken ?? token, "TAG_RESOLVE_FAILED", msg);
			scalar = new Scalar.Scalar(value);
		}
		scalar.range = range;
		scalar.source = value;
		if (type) scalar.type = type;
		if (tagName) scalar.tag = tagName;
		if (tag.format) scalar.format = tag.format;
		if (comment) scalar.comment = comment;
		return scalar;
	}
	function findScalarTagByName(schema, value, tagName, tagToken, onError) {
		if (tagName === "!") return schema[identity.SCALAR];
		const matchWithTest = [];
		for (const tag of schema.tags) if (!tag.collection && tag.tag === tagName) {
			if (tag.default && tag.test) matchWithTest.push(tag);
			else return tag;
		}
		for (const tag of matchWithTest) if (tag.test?.test(value)) return tag;
		const kt = schema.knownTags[tagName];
		if (kt && !kt.collection) {
			schema.tags.push(Object.assign({}, kt, {
				default: false,
				test: void 0
			}));
			return kt;
		}
		onError(tagToken, "TAG_RESOLVE_FAILED", `Unresolved tag: ${tagName}`, tagName !== "tag:yaml.org,2002:str");
		return schema[identity.SCALAR];
	}
	function findScalarTagByTest({ atKey, directives, schema }, value, token, onError) {
		const tag = schema.tags.find((tag) => (tag.default === true || atKey && tag.default === "key") && tag.test?.test(value)) || schema[identity.SCALAR];
		if (schema.compat) {
			const compat = schema.compat.find((tag) => tag.default && tag.test?.test(value)) ?? schema[identity.SCALAR];
			if (tag.tag !== compat.tag) onError(token, "TAG_RESOLVE_FAILED", `Value may be parsed as either ${directives.tagString(tag.tag)} or ${directives.tagString(compat.tag)}`, true);
		}
		return tag;
	}
	exports.composeScalar = composeScalar;
}));
// node_modules/yaml/dist/compose/util-empty-scalar-position.js
var require_util_empty_scalar_position = /* @__PURE__ */ __commonJSMin(((exports) => {
	function emptyScalarPosition(offset, before, pos) {
		if (before) {
			pos ?? (pos = before.length);
			for (let i = pos - 1; i >= 0; --i) {
				let st = before[i];
				switch (st.type) {
					case "space":
					case "comment":
					case "newline":
						offset -= st.source.length;
						continue;
				}
				st = before[++i];
				while (st?.type === "space") {
					offset += st.source.length;
					st = before[++i];
				}
				break;
			}
		}
		return offset;
	}
	exports.emptyScalarPosition = emptyScalarPosition;
}));
// node_modules/yaml/dist/compose/compose-node.js
var require_compose_node = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Alias = require_Alias();
	var identity = require_identity();
	var composeCollection = require_compose_collection();
	var composeScalar = require_compose_scalar();
	var resolveEnd = require_resolve_end();
	var utilEmptyScalarPosition = require_util_empty_scalar_position();
	const CN = {
		composeNode,
		composeEmptyNode
	};
	function composeNode(ctx, token, props, onError) {
		const atKey = ctx.atKey;
		const { spaceBefore, comment, anchor, tag } = props;
		let node;
		let isSrcToken = true;
		switch (token.type) {
			case "alias":
				node = composeAlias(ctx, token, onError);
				if (anchor || tag) onError(token, "ALIAS_PROPS", "An alias node must not specify any properties");
				break;
			case "scalar":
			case "single-quoted-scalar":
			case "double-quoted-scalar":
			case "block-scalar":
				node = composeScalar.composeScalar(ctx, token, tag, onError);
				if (anchor) node.anchor = anchor.source.substring(1);
				break;
			case "block-map":
			case "block-seq":
			case "flow-collection":
				try {
					node = composeCollection.composeCollection(CN, ctx, token, props, onError);
					if (anchor) node.anchor = anchor.source.substring(1);
				} catch (error) {
					onError(token, "RESOURCE_EXHAUSTION", error instanceof Error ? error.message : String(error));
				}
				break;
			default:
				onError(token, "UNEXPECTED_TOKEN", token.type === "error" ? token.message : `Unsupported token (type: ${token.type})`);
				isSrcToken = false;
		}
		node ?? (node = composeEmptyNode(ctx, token.offset, void 0, null, props, onError));
		if (anchor && node.anchor === "") onError(anchor, "BAD_ALIAS", "Anchor cannot be an empty string");
		if (atKey && ctx.options.stringKeys && (!identity.isScalar(node) || typeof node.value !== "string" || node.tag && node.tag !== "tag:yaml.org,2002:str")) onError(tag ?? token, "NON_STRING_KEY", "With stringKeys, all keys must be strings");
		if (spaceBefore) node.spaceBefore = true;
		if (comment) {
			if (token.type === "scalar" && token.source === "") node.comment = comment;
			else node.commentBefore = comment;
		}
		if (ctx.options.keepSourceTokens && isSrcToken) node.srcToken = token;
		return node;
	}
	function composeEmptyNode(ctx, offset, before, pos, { spaceBefore, comment, anchor, tag, end }, onError) {
		const token = {
			type: "scalar",
			offset: utilEmptyScalarPosition.emptyScalarPosition(offset, before, pos),
			indent: -1,
			source: ""
		};
		const node = composeScalar.composeScalar(ctx, token, tag, onError);
		if (anchor) {
			node.anchor = anchor.source.substring(1);
			if (node.anchor === "") onError(anchor, "BAD_ALIAS", "Anchor cannot be an empty string");
		}
		if (spaceBefore) node.spaceBefore = true;
		if (comment) {
			node.comment = comment;
			node.range[2] = end;
		}
		return node;
	}
	function composeAlias({ options }, { offset, source, end }, onError) {
		const alias = new Alias.Alias(source.substring(1));
		if (alias.source === "") onError(offset, "BAD_ALIAS", "Alias cannot be an empty string");
		if (alias.source.endsWith(":")) onError(offset + source.length - 1, "BAD_ALIAS", "Alias ending in : is ambiguous", true);
		const valueEnd = offset + source.length;
		const re = resolveEnd.resolveEnd(end, valueEnd, options.strict, onError);
		alias.range = [
			offset,
			valueEnd,
			re.offset
		];
		if (re.comment) alias.comment = re.comment;
		return alias;
	}
	exports.composeEmptyNode = composeEmptyNode;
	exports.composeNode = composeNode;
}));
// node_modules/yaml/dist/compose/compose-doc.js
var require_compose_doc = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Document = require_Document();
	var composeNode = require_compose_node();
	var resolveEnd = require_resolve_end();
	var resolveProps = require_resolve_props();
	function composeDoc(options, directives, { offset, start, value, end }, onError) {
		const opts = Object.assign({ _directives: directives }, options);
		const doc = new Document.Document(void 0, opts);
		const ctx = {
			atKey: false,
			atRoot: true,
			directives: doc.directives,
			options: doc.options,
			schema: doc.schema
		};
		const props = resolveProps.resolveProps(start, {
			indicator: "doc-start",
			next: value ?? end?.[0],
			offset,
			onError,
			parentIndent: 0,
			startOnNewline: true
		});
		if (props.found) {
			doc.directives.docStart = true;
			if (value && (value.type === "block-map" || value.type === "block-seq") && !props.hasNewline) onError(props.end, "MISSING_CHAR", "Block collection cannot start on same line with directives-end marker");
		}
		doc.contents = value ? composeNode.composeNode(ctx, value, props, onError) : composeNode.composeEmptyNode(ctx, props.end, start, null, props, onError);
		const contentEnd = doc.contents.range[2];
		const re = resolveEnd.resolveEnd(end, contentEnd, false, onError);
		if (re.comment) doc.comment = re.comment;
		doc.range = [
			offset,
			contentEnd,
			re.offset
		];
		return doc;
	}
	exports.composeDoc = composeDoc;
}));
// node_modules/yaml/dist/compose/composer.js
var require_composer = /* @__PURE__ */ __commonJSMin(((exports) => {
	var node_process = __require("process");
	var directives = require_directives();
	var Document = require_Document();
	var errors = require_errors();
	var identity = require_identity();
	var composeDoc = require_compose_doc();
	var resolveEnd = require_resolve_end();
	function getErrorPos(src) {
		if (typeof src === "number") return [src, src + 1];
		if (Array.isArray(src)) return src.length === 2 ? src : [src[0], src[1]];
		const { offset, source } = src;
		return [offset, offset + (typeof source === "string" ? source.length : 1)];
	}
	function parsePrelude(prelude) {
		let comment = "";
		let atComment = false;
		let afterEmptyLine = false;
		for (let i = 0; i < prelude.length; ++i) {
			const source = prelude[i];
			switch (source[0]) {
				case "#":
					comment += (comment === "" ? "" : afterEmptyLine ? "\n\n" : "\n") + (source.substring(1) || " ");
					atComment = true;
					afterEmptyLine = false;
					break;
				case "%":
					if (prelude[i + 1]?.[0] !== "#") i += 1;
					atComment = false;
					break;
				default:
					if (!atComment) afterEmptyLine = true;
					atComment = false;
			}
		}
		return {
			comment,
			afterEmptyLine
		};
	}
	/**
	* Compose a stream of CST nodes into a stream of YAML Documents.
	*
	* ```ts
	* import { Composer, Parser } from 'yaml'
	*
	* const src: string = ...
	* const tokens = new Parser().parse(src)
	* const docs = new Composer().compose(tokens)
	* ```
	*/
	var Composer = class {
		constructor(options = {}) {
			this.doc = null;
			this.atDirectives = false;
			this.prelude = [];
			this.errors = [];
			this.warnings = [];
			this.onError = (source, code, message, warning) => {
				const pos = getErrorPos(source);
				if (warning) this.warnings.push(new errors.YAMLWarning(pos, code, message));
				else this.errors.push(new errors.YAMLParseError(pos, code, message));
			};
			this.directives = new directives.Directives({ version: options.version || "1.2" });
			this.options = options;
		}
		decorate(doc, afterDoc) {
			const { comment, afterEmptyLine } = parsePrelude(this.prelude);
			if (comment) {
				const dc = doc.contents;
				if (afterDoc) doc.comment = doc.comment ? `${doc.comment}\n${comment}` : comment;
				else if (afterEmptyLine || doc.directives.docStart || !dc) doc.commentBefore = comment;
				else if (identity.isCollection(dc) && !dc.flow && dc.items.length > 0) {
					let it = dc.items[0];
					if (identity.isPair(it)) it = it.key;
					const cb = it.commentBefore;
					it.commentBefore = cb ? `${comment}\n${cb}` : comment;
				} else {
					const cb = dc.commentBefore;
					dc.commentBefore = cb ? `${comment}\n${cb}` : comment;
				}
			}
			if (afterDoc) {
				for (let i = 0; i < this.errors.length; ++i) doc.errors.push(this.errors[i]);
				for (let i = 0; i < this.warnings.length; ++i) doc.warnings.push(this.warnings[i]);
			} else {
				doc.errors = this.errors;
				doc.warnings = this.warnings;
			}
			this.prelude = [];
			this.errors = [];
			this.warnings = [];
		}
		/**
		* Current stream status information.
		*
		* Mostly useful at the end of input for an empty stream.
		*/
		streamInfo() {
			return {
				comment: parsePrelude(this.prelude).comment,
				directives: this.directives,
				errors: this.errors,
				warnings: this.warnings
			};
		}
		/**
		* Compose tokens into documents.
		*
		* @param forceDoc - If the stream contains no document, still emit a final document including any comments and directives that would be applied to a subsequent document.
		* @param endOffset - Should be set if `forceDoc` is also set, to set the document range end and to indicate errors correctly.
		*/
		*compose(tokens, forceDoc = false, endOffset = -1) {
			for (const token of tokens) yield* this.next(token);
			yield* this.end(forceDoc, endOffset);
		}
		/** Advance the composer by one CST token. */
		*next(token) {
			if (node_process.env.LOG_STREAM) console.dir(token, { depth: null });
			switch (token.type) {
				case "directive":
					this.directives.add(token.source, (offset, message, warning) => {
						const pos = getErrorPos(token);
						pos[0] += offset;
						this.onError(pos, "BAD_DIRECTIVE", message, warning);
					});
					this.prelude.push(token.source);
					this.atDirectives = true;
					break;
				case "document": {
					const doc = composeDoc.composeDoc(this.options, this.directives, token, this.onError);
					if (this.atDirectives && !doc.directives.docStart) this.onError(token, "MISSING_CHAR", "Missing directives-end/doc-start indicator line");
					this.decorate(doc, false);
					if (this.doc) yield this.doc;
					this.doc = doc;
					this.atDirectives = false;
					break;
				}
				case "byte-order-mark":
				case "space": break;
				case "comment":
				case "newline":
					this.prelude.push(token.source);
					break;
				case "error": {
					const msg = token.source ? `${token.message}: ${JSON.stringify(token.source)}` : token.message;
					const error = new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", msg);
					if (this.atDirectives || !this.doc) this.errors.push(error);
					else this.doc.errors.push(error);
					break;
				}
				case "doc-end": {
					if (!this.doc) {
						this.errors.push(new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", "Unexpected doc-end without preceding document"));
						break;
					}
					this.doc.directives.docEnd = true;
					const end = resolveEnd.resolveEnd(token.end, token.offset + token.source.length, this.doc.options.strict, this.onError);
					this.decorate(this.doc, true);
					if (end.comment) {
						const dc = this.doc.comment;
						this.doc.comment = dc ? `${dc}\n${end.comment}` : end.comment;
					}
					this.doc.range[2] = end.offset;
					break;
				}
				default: this.errors.push(new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", `Unsupported token ${token.type}`));
			}
		}
		/**
		* Call at end of input to yield any remaining document.
		*
		* @param forceDoc - If the stream contains no document, still emit a final document including any comments and directives that would be applied to a subsequent document.
		* @param endOffset - Should be set if `forceDoc` is also set, to set the document range end and to indicate errors correctly.
		*/
		*end(forceDoc = false, endOffset = -1) {
			if (this.doc) {
				this.decorate(this.doc, true);
				yield this.doc;
				this.doc = null;
			} else if (forceDoc) {
				const opts = Object.assign({ _directives: this.directives }, this.options);
				const doc = new Document.Document(void 0, opts);
				if (this.atDirectives) this.onError(endOffset, "MISSING_CHAR", "Missing directives-end indicator line");
				doc.range = [
					0,
					endOffset,
					endOffset
				];
				this.decorate(doc, false);
				yield doc;
			}
		}
	};
	exports.Composer = Composer;
}));
// node_modules/yaml/dist/parse/cst-scalar.js
var require_cst_scalar = /* @__PURE__ */ __commonJSMin(((exports) => {
	var resolveBlockScalar = require_resolve_block_scalar();
	var resolveFlowScalar = require_resolve_flow_scalar();
	var errors = require_errors();
	var stringifyString = require_stringifyString();
	function resolveAsScalar(token, strict = true, onError) {
		if (token) {
			const _onError = (pos, code, message) => {
				const offset = typeof pos === "number" ? pos : Array.isArray(pos) ? pos[0] : pos.offset;
				if (onError) onError(offset, code, message);
				else throw new errors.YAMLParseError([offset, offset + 1], code, message);
			};
			switch (token.type) {
				case "scalar":
				case "single-quoted-scalar":
				case "double-quoted-scalar": return resolveFlowScalar.resolveFlowScalar(token, strict, _onError);
				case "block-scalar": return resolveBlockScalar.resolveBlockScalar({ options: { strict } }, token, _onError);
			}
		}
		return null;
	}
	/**
	* Create a new scalar token with `value`
	*
	* Values that represent an actual string but may be parsed as a different type should use a `type` other than `'PLAIN'`,
	* as this function does not support any schema operations and won't check for such conflicts.
	*
	* @param value The string representation of the value, which will have its content properly indented.
	* @param context.end Comments and whitespace after the end of the value, or after the block scalar header. If undefined, a newline will be added.
	* @param context.implicitKey Being within an implicit key may affect the resolved type of the token's value.
	* @param context.indent The indent level of the token.
	* @param context.inFlow Is this scalar within a flow collection? This may affect the resolved type of the token's value.
	* @param context.offset The offset position of the token.
	* @param context.type The preferred type of the scalar token. If undefined, the previous type of the `token` will be used, defaulting to `'PLAIN'`.
	*/
	function createScalarToken(value, context) {
		const { implicitKey = false, indent, inFlow = false, offset = -1, type = "PLAIN" } = context;
		const source = stringifyString.stringifyString({
			type,
			value
		}, {
			implicitKey,
			indent: indent > 0 ? " ".repeat(indent) : "",
			inFlow,
			options: {
				blockQuote: true,
				lineWidth: -1
			}
		});
		const end = context.end ?? [{
			type: "newline",
			offset: -1,
			indent,
			source: "\n"
		}];
		switch (source[0]) {
			case "|":
			case ">": {
				const he = source.indexOf("\n");
				const head = source.substring(0, he);
				const body = source.substring(he + 1) + "\n";
				const props = [{
					type: "block-scalar-header",
					offset,
					indent,
					source: head
				}];
				if (!addEndtoBlockProps(props, end)) props.push({
					type: "newline",
					offset: -1,
					indent,
					source: "\n"
				});
				return {
					type: "block-scalar",
					offset,
					indent,
					props,
					source: body
				};
			}
			case "\"": return {
				type: "double-quoted-scalar",
				offset,
				indent,
				source,
				end
			};
			case "'": return {
				type: "single-quoted-scalar",
				offset,
				indent,
				source,
				end
			};
			default: return {
				type: "scalar",
				offset,
				indent,
				source,
				end
			};
		}
	}
	/**
	* Set the value of `token` to the given string `value`, overwriting any previous contents and type that it may have.
	*
	* Best efforts are made to retain any comments previously associated with the `token`,
	* though all contents within a collection's `items` will be overwritten.
	*
	* Values that represent an actual string but may be parsed as a different type should use a `type` other than `'PLAIN'`,
	* as this function does not support any schema operations and won't check for such conflicts.
	*
	* @param token Any token. If it does not include an `indent` value, the value will be stringified as if it were an implicit key.
	* @param value The string representation of the value, which will have its content properly indented.
	* @param context.afterKey In most cases, values after a key should have an additional level of indentation.
	* @param context.implicitKey Being within an implicit key may affect the resolved type of the token's value.
	* @param context.inFlow Being within a flow collection may affect the resolved type of the token's value.
	* @param context.type The preferred type of the scalar token. If undefined, the previous type of the `token` will be used, defaulting to `'PLAIN'`.
	*/
	function setScalarValue(token, value, context = {}) {
		let { afterKey = false, implicitKey = false, inFlow = false, type } = context;
		let indent = "indent" in token ? token.indent : null;
		if (afterKey && typeof indent === "number") indent += 2;
		if (!type) switch (token.type) {
			case "single-quoted-scalar":
				type = "QUOTE_SINGLE";
				break;
			case "double-quoted-scalar":
				type = "QUOTE_DOUBLE";
				break;
			case "block-scalar": {
				const header = token.props[0];
				if (header.type !== "block-scalar-header") throw new Error("Invalid block scalar header");
				type = header.source[0] === ">" ? "BLOCK_FOLDED" : "BLOCK_LITERAL";
				break;
			}
			default: type = "PLAIN";
		}
		const source = stringifyString.stringifyString({
			type,
			value
		}, {
			implicitKey: implicitKey || indent === null,
			indent: indent !== null && indent > 0 ? " ".repeat(indent) : "",
			inFlow,
			options: {
				blockQuote: true,
				lineWidth: -1
			}
		});
		switch (source[0]) {
			case "|":
			case ">":
				setBlockScalarValue(token, source);
				break;
			case "\"":
				setFlowScalarValue(token, source, "double-quoted-scalar");
				break;
			case "'":
				setFlowScalarValue(token, source, "single-quoted-scalar");
				break;
			default: setFlowScalarValue(token, source, "scalar");
		}
	}
	function setBlockScalarValue(token, source) {
		const he = source.indexOf("\n");
		const head = source.substring(0, he);
		const body = source.substring(he + 1) + "\n";
		if (token.type === "block-scalar") {
			const header = token.props[0];
			if (header.type !== "block-scalar-header") throw new Error("Invalid block scalar header");
			header.source = head;
			token.source = body;
		} else {
			const { offset } = token;
			const indent = "indent" in token ? token.indent : -1;
			const props = [{
				type: "block-scalar-header",
				offset,
				indent,
				source: head
			}];
			if (!addEndtoBlockProps(props, "end" in token ? token.end : void 0)) props.push({
				type: "newline",
				offset: -1,
				indent,
				source: "\n"
			});
			for (const key of Object.keys(token)) if (key !== "type" && key !== "offset") delete token[key];
			Object.assign(token, {
				type: "block-scalar",
				indent,
				props,
				source: body
			});
		}
	}
	/** @returns `true` if last token is a newline */
	function addEndtoBlockProps(props, end) {
		if (end) for (const st of end) switch (st.type) {
			case "space":
			case "comment":
				props.push(st);
				break;
			case "newline":
				props.push(st);
				return true;
		}
		return false;
	}
	function setFlowScalarValue(token, source, type) {
		switch (token.type) {
			case "scalar":
			case "double-quoted-scalar":
			case "single-quoted-scalar":
				token.type = type;
				token.source = source;
				break;
			case "block-scalar": {
				const end = token.props.slice(1);
				let oa = source.length;
				if (token.props[0].type === "block-scalar-header") oa -= token.props[0].source.length;
				for (const tok of end) tok.offset += oa;
				delete token.props;
				Object.assign(token, {
					type,
					source,
					end
				});
				break;
			}
			case "block-map":
			case "block-seq": {
				const nl = {
					type: "newline",
					offset: token.offset + source.length,
					indent: token.indent,
					source: "\n"
				};
				delete token.items;
				Object.assign(token, {
					type,
					source,
					end: [nl]
				});
				break;
			}
			default: {
				const indent = "indent" in token ? token.indent : -1;
				const end = "end" in token && Array.isArray(token.end) ? token.end.filter((st) => st.type === "space" || st.type === "comment" || st.type === "newline") : [];
				for (const key of Object.keys(token)) if (key !== "type" && key !== "offset") delete token[key];
				Object.assign(token, {
					type,
					indent,
					source,
					end
				});
			}
		}
	}
	exports.createScalarToken = createScalarToken;
	exports.resolveAsScalar = resolveAsScalar;
	exports.setScalarValue = setScalarValue;
}));
// node_modules/yaml/dist/parse/cst-stringify.js
var require_cst_stringify = /* @__PURE__ */ __commonJSMin(((exports) => {
	/**
	* Stringify a CST document, token, or collection item
	*
	* Fair warning: This applies no validation whatsoever, and
	* simply concatenates the sources in their logical order.
	*/
	const stringify = (cst) => "type" in cst ? stringifyToken(cst) : stringifyItem(cst);
	function stringifyToken(token) {
		switch (token.type) {
			case "block-scalar": {
				let res = "";
				for (const tok of token.props) res += stringifyToken(tok);
				return res + token.source;
			}
			case "block-map":
			case "block-seq": {
				let res = "";
				for (const item of token.items) res += stringifyItem(item);
				return res;
			}
			case "flow-collection": {
				let res = token.start.source;
				for (const item of token.items) res += stringifyItem(item);
				for (const st of token.end) res += st.source;
				return res;
			}
			case "document": {
				let res = stringifyItem(token);
				if (token.end) for (const st of token.end) res += st.source;
				return res;
			}
			default: {
				let res = token.source;
				if ("end" in token && token.end) for (const st of token.end) res += st.source;
				return res;
			}
		}
	}
	function stringifyItem({ start, key, sep, value }) {
		let res = "";
		for (const st of start) res += st.source;
		if (key) res += stringifyToken(key);
		if (sep) for (const st of sep) res += st.source;
		if (value) res += stringifyToken(value);
		return res;
	}
	exports.stringify = stringify;
}));
// node_modules/yaml/dist/parse/cst-visit.js
var require_cst_visit = /* @__PURE__ */ __commonJSMin(((exports) => {
	const BREAK = Symbol("break visit");
	const SKIP = Symbol("skip children");
	const REMOVE = Symbol("remove item");
	/**
	* Apply a visitor to a CST document or item.
	*
	* Walks through the tree (depth-first) starting from the root, calling a
	* `visitor` function with two arguments when entering each item:
	*   - `item`: The current item, which included the following members:
	*     - `start: SourceToken[]` – Source tokens before the key or value,
	*       possibly including its anchor or tag.
	*     - `key?: Token | null` – Set for pair values. May then be `null`, if
	*       the key before the `:` separator is empty.
	*     - `sep?: SourceToken[]` – Source tokens between the key and the value,
	*       which should include the `:` map value indicator if `value` is set.
	*     - `value?: Token` – The value of a sequence item, or of a map pair.
	*   - `path`: The steps from the root to the current node, as an array of
	*     `['key' | 'value', number]` tuples.
	*
	* The return value of the visitor may be used to control the traversal:
	*   - `undefined` (default): Do nothing and continue
	*   - `visit.SKIP`: Do not visit the children of this token, continue with
	*      next sibling
	*   - `visit.BREAK`: Terminate traversal completely
	*   - `visit.REMOVE`: Remove the current item, then continue with the next one
	*   - `number`: Set the index of the next step. This is useful especially if
	*     the index of the current token has changed.
	*   - `function`: Define the next visitor for this item. After the original
	*     visitor is called on item entry, next visitors are called after handling
	*     a non-empty `key` and when exiting the item.
	*/
	function visit(cst, visitor) {
		if ("type" in cst && cst.type === "document") cst = {
			start: cst.start,
			value: cst.value
		};
		_visit(Object.freeze([]), cst, visitor);
	}
	/** Terminate visit traversal completely */
	visit.BREAK = BREAK;
	/** Do not visit the children of the current item */
	visit.SKIP = SKIP;
	/** Remove the current item */
	visit.REMOVE = REMOVE;
	/** Find the item at `path` from `cst` as the root */
	visit.itemAtPath = (cst, path) => {
		let item = cst;
		for (const [field, index] of path) {
			const tok = item?.[field];
			if (tok && "items" in tok) item = tok.items[index];
			else return void 0;
		}
		return item;
	};
	/**
	* Get the immediate parent collection of the item at `path` from `cst` as the root.
	*
	* Throws an error if the collection is not found, which should never happen if the item itself exists.
	*/
	visit.parentCollection = (cst, path) => {
		const parent = visit.itemAtPath(cst, path.slice(0, -1));
		const field = path[path.length - 1][0];
		const coll = parent?.[field];
		if (coll && "items" in coll) return coll;
		throw new Error("Parent collection not found");
	};
	function _visit(path, item, visitor) {
		let ctrl = visitor(item, path);
		if (typeof ctrl === "symbol") return ctrl;
		for (const field of ["key", "value"]) {
			const token = item[field];
			if (token && "items" in token) {
				for (let i = 0; i < token.items.length; ++i) {
					const ci = _visit(Object.freeze(path.concat([[field, i]])), token.items[i], visitor);
					if (typeof ci === "number") i = ci - 1;
					else if (ci === BREAK) return BREAK;
					else if (ci === REMOVE) {
						token.items.splice(i, 1);
						i -= 1;
					}
				}
				if (typeof ctrl === "function" && field === "key") ctrl = ctrl(item, path);
			}
		}
		return typeof ctrl === "function" ? ctrl(item, path) : ctrl;
	}
	exports.visit = visit;
}));
// node_modules/yaml/dist/parse/cst.js
var require_cst = /* @__PURE__ */ __commonJSMin(((exports) => {
	var cstScalar = require_cst_scalar();
	var cstStringify = require_cst_stringify();
	var cstVisit = require_cst_visit();
	/** The byte order mark */
	const BOM = "﻿";
	/** Start of doc-mode */
	const DOCUMENT = "";
	/** Unexpected end of flow-mode */
	const FLOW_END = "";
	/** Next token is a scalar value */
	const SCALAR = "";
	/** @returns `true` if `token` is a flow or block collection */
	const isCollection = (token) => !!token && "items" in token;
	/** @returns `true` if `token` is a flow or block scalar; not an alias */
	const isScalar = (token) => !!token && (token.type === "scalar" || token.type === "single-quoted-scalar" || token.type === "double-quoted-scalar" || token.type === "block-scalar");
	/* istanbul ignore next */
	/** Get a printable representation of a lexer token */
	function prettyToken(token) {
		switch (token) {
			case BOM: return "<BOM>";
			case DOCUMENT: return "<DOC>";
			case FLOW_END: return "<FLOW_END>";
			case SCALAR: return "<SCALAR>";
			default: return JSON.stringify(token);
		}
	}
	/** Identify the type of a lexer token. May return `null` for unknown tokens. */
	function tokenType(source) {
		switch (source) {
			case BOM: return "byte-order-mark";
			case DOCUMENT: return "doc-mode";
			case FLOW_END: return "flow-error-end";
			case SCALAR: return "scalar";
			case "---": return "doc-start";
			case "...": return "doc-end";
			case "":
			case "\n":
			case "\r\n": return "newline";
			case "-": return "seq-item-ind";
			case "?": return "explicit-key-ind";
			case ":": return "map-value-ind";
			case "{": return "flow-map-start";
			case "}": return "flow-map-end";
			case "[": return "flow-seq-start";
			case "]": return "flow-seq-end";
			case ",": return "comma";
		}
		switch (source[0]) {
			case " ":
			case "	": return "space";
			case "#": return "comment";
			case "%": return "directive-line";
			case "*": return "alias";
			case "&": return "anchor";
			case "!": return "tag";
			case "'": return "single-quoted-scalar";
			case "\"": return "double-quoted-scalar";
			case "|":
			case ">": return "block-scalar-header";
		}
		return null;
	}
	exports.createScalarToken = cstScalar.createScalarToken;
	exports.resolveAsScalar = cstScalar.resolveAsScalar;
	exports.setScalarValue = cstScalar.setScalarValue;
	exports.stringify = cstStringify.stringify;
	exports.visit = cstVisit.visit;
	exports.BOM = BOM;
	exports.DOCUMENT = DOCUMENT;
	exports.FLOW_END = FLOW_END;
	exports.SCALAR = SCALAR;
	exports.isCollection = isCollection;
	exports.isScalar = isScalar;
	exports.prettyToken = prettyToken;
	exports.tokenType = tokenType;
}));
// node_modules/yaml/dist/parse/lexer.js
var require_lexer = /* @__PURE__ */ __commonJSMin(((exports) => {
	var cst = require_cst();
	function isEmpty(ch) {
		switch (ch) {
			case void 0:
			case " ":
			case "\n":
			case "\r":
			case "	": return true;
			default: return false;
		}
	}
	const hexDigits = /* @__PURE__ */ new Set("0123456789ABCDEFabcdef");
	const tagChars = /* @__PURE__ */ new Set("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-#;/?:@&=+$_.!~*'()");
	const flowIndicatorChars = /* @__PURE__ */ new Set(",[]{}");
	const invalidAnchorChars = /* @__PURE__ */ new Set(" ,[]{}\n\r	");
	const isNotAnchorChar = (ch) => !ch || invalidAnchorChars.has(ch);
	/**
	* Splits an input string into lexical tokens, i.e. smaller strings that are
	* easily identifiable by `tokens.tokenType()`.
	*
	* Lexing starts always in a "stream" context. Incomplete input may be buffered
	* until a complete token can be emitted.
	*
	* In addition to slices of the original input, the following control characters
	* may also be emitted:
	*
	* - `\x02` (Start of Text): A document starts with the next token
	* - `\x18` (Cancel): Unexpected end of flow-mode (indicates an error)
	* - `\x1f` (Unit Separator): Next token is a scalar value
	* - `\u{FEFF}` (Byte order mark): Emitted separately outside documents
	*/
	var Lexer = class {
		constructor() {
			/**
			* Flag indicating whether the end of the current buffer marks the end of
			* all input
			*/
			this.atEnd = false;
			/**
			* Explicit indent set in block scalar header, as an offset from the current
			* minimum indent, so e.g. set to 1 from a header `|2+`. Set to -1 if not
			* explicitly set.
			*/
			this.blockScalarIndent = -1;
			/**
			* Block scalars that include a + (keep) chomping indicator in their header
			* include trailing empty lines, which are otherwise excluded from the
			* scalar's contents.
			*/
			this.blockScalarKeep = false;
			/** Current input */
			this.buffer = "";
			/**
			* Flag noting whether the map value indicator : can immediately follow this
			* node within a flow context.
			*/
			this.flowKey = false;
			/** Count of surrounding flow collection levels. */
			this.flowLevel = 0;
			/**
			* Minimum level of indentation required for next lines to be parsed as a
			* part of the current scalar value.
			*/
			this.indentNext = 0;
			/** Indentation level of the current line. */
			this.indentValue = 0;
			/** Position of the next \n character. */
			this.lineEndPos = null;
			/** Stores the state of the lexer if reaching the end of incpomplete input */
			this.next = null;
			/** A pointer to `buffer`; the current position of the lexer. */
			this.pos = 0;
		}
		/**
		* Generate YAML tokens from the `source` string. If `incomplete`,
		* a part of the last line may be left as a buffer for the next call.
		*
		* @returns A generator of lexical tokens
		*/
		*lex(source, incomplete = false) {
			if (source) {
				if (typeof source !== "string") throw TypeError("source is not a string");
				this.buffer = this.buffer ? this.buffer + source : source;
				this.lineEndPos = null;
			}
			this.atEnd = !incomplete;
			let next = this.next ?? "stream";
			while (next && (incomplete || this.hasChars(1))) next = yield* this.parseNext(next);
		}
		atLineEnd() {
			let i = this.pos;
			let ch = this.buffer[i];
			while (ch === " " || ch === "	") ch = this.buffer[++i];
			if (!ch || ch === "#" || ch === "\n") return true;
			if (ch === "\r") return this.buffer[i + 1] === "\n";
			return false;
		}
		charAt(n) {
			return this.buffer[this.pos + n];
		}
		continueScalar(offset) {
			let ch = this.buffer[offset];
			if (this.indentNext > 0) {
				let indent = 0;
				while (ch === " ") ch = this.buffer[++indent + offset];
				if (ch === "\r") {
					const next = this.buffer[indent + offset + 1];
					if (next === "\n" || !next && !this.atEnd) return offset + indent + 1;
				}
				return ch === "\n" || indent >= this.indentNext || !ch && !this.atEnd ? offset + indent : -1;
			}
			if (ch === "-" || ch === ".") {
				const dt = this.buffer.substr(offset, 3);
				if ((dt === "---" || dt === "...") && isEmpty(this.buffer[offset + 3])) return -1;
			}
			return offset;
		}
		getLine() {
			let end = this.lineEndPos;
			if (typeof end !== "number" || end !== -1 && end < this.pos) {
				end = this.buffer.indexOf("\n", this.pos);
				this.lineEndPos = end;
			}
			if (end === -1) return this.atEnd ? this.buffer.substring(this.pos) : null;
			if (this.buffer[end - 1] === "\r") end -= 1;
			return this.buffer.substring(this.pos, end);
		}
		hasChars(n) {
			return this.pos + n <= this.buffer.length;
		}
		setNext(state) {
			this.buffer = this.buffer.substring(this.pos);
			this.pos = 0;
			this.lineEndPos = null;
			this.next = state;
			return null;
		}
		peek(n) {
			return this.buffer.substr(this.pos, n);
		}
		*parseNext(next) {
			switch (next) {
				case "stream": return yield* this.parseStream();
				case "line-start": return yield* this.parseLineStart();
				case "block-start": return yield* this.parseBlockStart();
				case "doc": return yield* this.parseDocument();
				case "flow": return yield* this.parseFlowCollection();
				case "quoted-scalar": return yield* this.parseQuotedScalar();
				case "block-scalar": return yield* this.parseBlockScalar();
				case "plain-scalar": return yield* this.parsePlainScalar();
			}
		}
		*parseStream() {
			let line = this.getLine();
			if (line === null) return this.setNext("stream");
			if (line[0] === cst.BOM) {
				yield* this.pushCount(1);
				line = line.substring(1);
			}
			if (line[0] === "%") {
				let dirEnd = line.length;
				let cs = line.indexOf("#");
				while (cs !== -1) {
					const ch = line[cs - 1];
					if (ch === " " || ch === "	") {
						dirEnd = cs - 1;
						break;
					} else cs = line.indexOf("#", cs + 1);
				}
				while (true) {
					const ch = line[dirEnd - 1];
					if (ch === " " || ch === "	") dirEnd -= 1;
					else break;
				}
				const n = (yield* this.pushCount(dirEnd)) + (yield* this.pushSpaces(true));
				yield* this.pushCount(line.length - n);
				this.pushNewline();
				return "stream";
			}
			if (this.atLineEnd()) {
				const sp = yield* this.pushSpaces(true);
				yield* this.pushCount(line.length - sp);
				yield* this.pushNewline();
				return "stream";
			}
			yield cst.DOCUMENT;
			return yield* this.parseLineStart();
		}
		*parseLineStart() {
			const ch = this.charAt(0);
			if (!ch && !this.atEnd) return this.setNext("line-start");
			if (ch === "-" || ch === ".") {
				if (!this.atEnd && !this.hasChars(4)) return this.setNext("line-start");
				const s = this.peek(3);
				if ((s === "---" || s === "...") && isEmpty(this.charAt(3))) {
					yield* this.pushCount(3);
					this.indentValue = 0;
					this.indentNext = 0;
					return s === "---" ? "doc" : "stream";
				}
			}
			this.indentValue = yield* this.pushSpaces(false);
			if (this.indentNext > this.indentValue && !isEmpty(this.charAt(1))) this.indentNext = this.indentValue;
			return yield* this.parseBlockStart();
		}
		*parseBlockStart() {
			const [ch0, ch1] = this.peek(2);
			if (!ch1 && !this.atEnd) return this.setNext("block-start");
			if ((ch0 === "-" || ch0 === "?" || ch0 === ":") && isEmpty(ch1)) {
				const n = (yield* this.pushCount(1)) + (yield* this.pushSpaces(true));
				this.indentNext = this.indentValue + 1;
				this.indentValue += n;
				return "block-start";
			}
			return "doc";
		}
		*parseDocument() {
			yield* this.pushSpaces(true);
			const line = this.getLine();
			if (line === null) return this.setNext("doc");
			let n = yield* this.pushIndicators();
			switch (line[n]) {
				case "#": yield* this.pushCount(line.length - n);
				case void 0:
					yield* this.pushNewline();
					return yield* this.parseLineStart();
				case "{":
				case "[":
					yield* this.pushCount(1);
					this.flowKey = false;
					this.flowLevel = 1;
					return "flow";
				case "}":
				case "]":
					yield* this.pushCount(1);
					return "doc";
				case "*":
					yield* this.pushUntil(isNotAnchorChar);
					return "doc";
				case "\"":
				case "'": return yield* this.parseQuotedScalar();
				case "|":
				case ">":
					n += yield* this.parseBlockScalarHeader();
					n += yield* this.pushSpaces(true);
					yield* this.pushCount(line.length - n);
					yield* this.pushNewline();
					return yield* this.parseBlockScalar();
				default: return yield* this.parsePlainScalar();
			}
		}
		*parseFlowCollection() {
			let nl, sp;
			let indent = -1;
			do {
				nl = yield* this.pushNewline();
				if (nl > 0) {
					sp = yield* this.pushSpaces(false);
					this.indentValue = indent = sp;
				} else sp = 0;
				sp += yield* this.pushSpaces(true);
			} while (nl + sp > 0);
			const line = this.getLine();
			if (line === null) return this.setNext("flow");
			if (indent !== -1 && indent < this.indentNext && line[0] !== "#" || indent === 0 && (line.startsWith("---") || line.startsWith("...")) && isEmpty(line[3])) {
				if (!(indent === this.indentNext - 1 && this.flowLevel === 1 && (line[0] === "]" || line[0] === "}"))) {
					this.flowLevel = 0;
					yield cst.FLOW_END;
					return yield* this.parseLineStart();
				}
			}
			let n = 0;
			while (line[n] === ",") {
				n += yield* this.pushCount(1);
				n += yield* this.pushSpaces(true);
				this.flowKey = false;
			}
			n += yield* this.pushIndicators();
			switch (line[n]) {
				case void 0: return "flow";
				case "#":
					yield* this.pushCount(line.length - n);
					return "flow";
				case "{":
				case "[":
					yield* this.pushCount(1);
					this.flowKey = false;
					this.flowLevel += 1;
					return "flow";
				case "}":
				case "]":
					yield* this.pushCount(1);
					this.flowKey = true;
					this.flowLevel -= 1;
					return this.flowLevel ? "flow" : "doc";
				case "*":
					yield* this.pushUntil(isNotAnchorChar);
					return "flow";
				case "\"":
				case "'":
					this.flowKey = true;
					return yield* this.parseQuotedScalar();
				case ":": {
					const next = this.charAt(1);
					if (this.flowKey || isEmpty(next) || next === ",") {
						this.flowKey = false;
						yield* this.pushCount(1);
						yield* this.pushSpaces(true);
						return "flow";
					}
				}
				default:
					this.flowKey = false;
					return yield* this.parsePlainScalar();
			}
		}
		*parseQuotedScalar() {
			const quote = this.charAt(0);
			let end = this.buffer.indexOf(quote, this.pos + 1);
			if (quote === "'") while (end !== -1 && this.buffer[end + 1] === "'") end = this.buffer.indexOf("'", end + 2);
			else while (end !== -1) {
				let n = 0;
				while (this.buffer[end - 1 - n] === "\\") n += 1;
				if (n % 2 === 0) break;
				end = this.buffer.indexOf("\"", end + 1);
			}
			const qb = this.buffer.substring(0, end);
			let nl = qb.indexOf("\n", this.pos);
			if (nl !== -1) {
				while (nl !== -1) {
					const cs = this.continueScalar(nl + 1);
					if (cs === -1) break;
					nl = qb.indexOf("\n", cs);
				}
				if (nl !== -1) end = nl - (qb[nl - 1] === "\r" ? 2 : 1);
			}
			if (end === -1) {
				if (!this.atEnd) return this.setNext("quoted-scalar");
				end = this.buffer.length;
			}
			yield* this.pushToIndex(end + 1, false);
			return this.flowLevel ? "flow" : "doc";
		}
		*parseBlockScalarHeader() {
			this.blockScalarIndent = -1;
			this.blockScalarKeep = false;
			let i = this.pos;
			while (true) {
				const ch = this.buffer[++i];
				if (ch === "+") this.blockScalarKeep = true;
				else if (ch > "0" && ch <= "9") this.blockScalarIndent = Number(ch) - 1;
				else if (ch !== "-") break;
			}
			return yield* this.pushUntil((ch) => isEmpty(ch) || ch === "#");
		}
		*parseBlockScalar() {
			let nl = this.pos - 1;
			let indent = 0;
			let ch;
			loop: for (let i = this.pos; ch = this.buffer[i]; ++i) switch (ch) {
				case " ":
					indent += 1;
					break;
				case "\n":
					nl = i;
					indent = 0;
					break;
				case "\r": {
					const next = this.buffer[i + 1];
					if (!next && !this.atEnd) return this.setNext("block-scalar");
					if (next === "\n") break;
				}
				default: break loop;
			}
			if (!ch && !this.atEnd) return this.setNext("block-scalar");
			if (indent >= this.indentNext) {
				if (this.blockScalarIndent === -1) this.indentNext = indent;
				else this.indentNext = this.blockScalarIndent + (this.indentNext === 0 ? 1 : this.indentNext);
				do {
					const cs = this.continueScalar(nl + 1);
					if (cs === -1) break;
					nl = this.buffer.indexOf("\n", cs);
				} while (nl !== -1);
				if (nl === -1) {
					if (!this.atEnd) return this.setNext("block-scalar");
					nl = this.buffer.length;
				}
			}
			let i = nl + 1;
			ch = this.buffer[i];
			while (ch === " ") ch = this.buffer[++i];
			if (ch === "	") {
				while (ch === "	" || ch === " " || ch === "\r" || ch === "\n") ch = this.buffer[++i];
				nl = i - 1;
			} else if (!this.blockScalarKeep) do {
				let i = nl - 1;
				let ch = this.buffer[i];
				if (ch === "\r") ch = this.buffer[--i];
				const lastChar = i;
				while (ch === " ") ch = this.buffer[--i];
				if (ch === "\n" && i >= this.pos && i + 1 + indent > lastChar) nl = i;
				else break;
			} while (true);
			yield cst.SCALAR;
			yield* this.pushToIndex(nl + 1, true);
			return yield* this.parseLineStart();
		}
		*parsePlainScalar() {
			const inFlow = this.flowLevel > 0;
			let end = this.pos - 1;
			let i = this.pos - 1;
			let ch;
			while (ch = this.buffer[++i]) if (ch === ":") {
				const next = this.buffer[i + 1];
				if (isEmpty(next) || inFlow && flowIndicatorChars.has(next)) break;
				end = i;
			} else if (isEmpty(ch)) {
				let next = this.buffer[i + 1];
				if (ch === "\r") {
					if (next === "\n") {
						i += 1;
						ch = "\n";
						next = this.buffer[i + 1];
					} else end = i;
				}
				if (next === "#" || inFlow && flowIndicatorChars.has(next)) break;
				if (ch === "\n") {
					const cs = this.continueScalar(i + 1);
					if (cs === -1) break;
					i = Math.max(i, cs - 2);
				}
			} else {
				if (inFlow && flowIndicatorChars.has(ch)) break;
				end = i;
			}
			if (!ch && !this.atEnd) return this.setNext("plain-scalar");
			yield cst.SCALAR;
			yield* this.pushToIndex(end + 1, true);
			return inFlow ? "flow" : "doc";
		}
		*pushCount(n) {
			if (n > 0) {
				yield this.buffer.substr(this.pos, n);
				this.pos += n;
				return n;
			}
			return 0;
		}
		*pushToIndex(i, allowEmpty) {
			const s = this.buffer.slice(this.pos, i);
			if (s) {
				yield s;
				this.pos += s.length;
				return s.length;
			} else if (allowEmpty) yield "";
			return 0;
		}
		*pushIndicators() {
			let n = 0;
			loop: while (true) {
				switch (this.charAt(0)) {
					case "!":
						n += yield* this.pushTag();
						n += yield* this.pushSpaces(true);
						continue loop;
					case "&":
						n += yield* this.pushUntil(isNotAnchorChar);
						n += yield* this.pushSpaces(true);
						continue loop;
					case "-":
					case "?":
					case ":": {
						const inFlow = this.flowLevel > 0;
						const ch1 = this.charAt(1);
						if (isEmpty(ch1) || inFlow && flowIndicatorChars.has(ch1)) {
							if (!inFlow) this.indentNext = this.indentValue + 1;
							else if (this.flowKey) this.flowKey = false;
							n += yield* this.pushCount(1);
							n += yield* this.pushSpaces(true);
							continue loop;
						}
					}
				}
				break loop;
			}
			return n;
		}
		*pushTag() {
			if (this.charAt(1) === "<") {
				let i = this.pos + 2;
				let ch = this.buffer[i];
				while (!isEmpty(ch) && ch !== ">") ch = this.buffer[++i];
				return yield* this.pushToIndex(ch === ">" ? i + 1 : i, false);
			} else {
				let i = this.pos + 1;
				let ch = this.buffer[i];
				while (ch) if (tagChars.has(ch)) ch = this.buffer[++i];
				else if (ch === "%" && hexDigits.has(this.buffer[i + 1]) && hexDigits.has(this.buffer[i + 2])) ch = this.buffer[i += 3];
				else break;
				return yield* this.pushToIndex(i, false);
			}
		}
		*pushNewline() {
			const ch = this.buffer[this.pos];
			if (ch === "\n") return yield* this.pushCount(1);
			else if (ch === "\r" && this.charAt(1) === "\n") return yield* this.pushCount(2);
			else return 0;
		}
		*pushSpaces(allowTabs) {
			let i = this.pos - 1;
			let ch;
			do
				ch = this.buffer[++i];
			while (ch === " " || allowTabs && ch === "	");
			const n = i - this.pos;
			if (n > 0) {
				yield this.buffer.substr(this.pos, n);
				this.pos = i;
			}
			return n;
		}
		*pushUntil(test) {
			let i = this.pos;
			let ch = this.buffer[i];
			while (!test(ch)) ch = this.buffer[++i];
			return yield* this.pushToIndex(i, false);
		}
	};
	exports.Lexer = Lexer;
}));
// node_modules/yaml/dist/parse/line-counter.js
var require_line_counter = /* @__PURE__ */ __commonJSMin(((exports) => {
	/**
	* Tracks newlines during parsing in order to provide an efficient API for
	* determining the one-indexed `{ line, col }` position for any offset
	* within the input.
	*/
	var LineCounter = class {
		constructor() {
			this.lineStarts = [];
			/**
			* Should be called in ascending order. Otherwise, call
			* `lineCounter.lineStarts.sort()` before calling `linePos()`.
			*/
			this.addNewLine = (offset) => this.lineStarts.push(offset);
			/**
			* Performs a binary search and returns the 1-indexed { line, col }
			* position of `offset`. If `line === 0`, `addNewLine` has never been
			* called or `offset` is before the first known newline.
			*/
			this.linePos = (offset) => {
				let low = 0;
				let high = this.lineStarts.length;
				while (low < high) {
					const mid = low + high >> 1;
					if (this.lineStarts[mid] < offset) low = mid + 1;
					else high = mid;
				}
				if (this.lineStarts[low] === offset) return {
					line: low + 1,
					col: 1
				};
				if (low === 0) return {
					line: 0,
					col: offset
				};
				const start = this.lineStarts[low - 1];
				return {
					line: low,
					col: offset - start + 1
				};
			};
		}
	};
	exports.LineCounter = LineCounter;
}));
// node_modules/yaml/dist/parse/parser.js
var require_parser = /* @__PURE__ */ __commonJSMin(((exports) => {
	var node_process = __require("process");
	var cst = require_cst();
	var lexer = require_lexer();
	function includesToken(list, type) {
		for (let i = 0; i < list.length; ++i) if (list[i].type === type) return true;
		return false;
	}
	function findNonEmptyIndex(list) {
		for (let i = 0; i < list.length; ++i) switch (list[i].type) {
			case "space":
			case "comment":
			case "newline": break;
			default: return i;
		}
		return -1;
	}
	function isFlowToken(token) {
		switch (token?.type) {
			case "alias":
			case "scalar":
			case "single-quoted-scalar":
			case "double-quoted-scalar":
			case "flow-collection": return true;
			default: return false;
		}
	}
	function getPrevProps(parent) {
		switch (parent.type) {
			case "document": return parent.start;
			case "block-map": {
				const it = parent.items[parent.items.length - 1];
				return it.sep ?? it.start;
			}
			case "block-seq": return parent.items[parent.items.length - 1].start;
			/* istanbul ignore next should not happen */
			default: return [];
		}
	}
	/** Note: May modify input array */
	function getFirstKeyStartProps(prev) {
		if (prev.length === 0) return [];
		let i = prev.length;
		loop: while (--i >= 0) switch (prev[i].type) {
			case "doc-start":
			case "explicit-key-ind":
			case "map-value-ind":
			case "seq-item-ind":
			case "newline": break loop;
		}
		while (prev[++i]?.type === "space");
		return prev.splice(i, prev.length);
	}
	function arrayPushArray(target, source) {
		if (source.length < 1e5) Array.prototype.push.apply(target, source);
		else for (let i = 0; i < source.length; ++i) target.push(source[i]);
	}
	function fixFlowSeqItems(fc) {
		if (fc.start.type === "flow-seq-start") {
			for (const it of fc.items) if (it.sep && !it.value && !includesToken(it.start, "explicit-key-ind") && !includesToken(it.sep, "map-value-ind")) {
				if (it.key) it.value = it.key;
				delete it.key;
				if (isFlowToken(it.value)) {
					if (it.value.end) arrayPushArray(it.value.end, it.sep);
					else it.value.end = it.sep;
				} else arrayPushArray(it.start, it.sep);
				delete it.sep;
			}
		}
	}
	/**
	* A YAML concrete syntax tree (CST) parser
	*
	* ```ts
	* const src: string = ...
	* for (const token of new Parser().parse(src)) {
	*   // token: Token
	* }
	* ```
	*
	* To use the parser with a user-provided lexer:
	*
	* ```ts
	* function* parse(source: string, lexer: Lexer) {
	*   const parser = new Parser()
	*   for (const lexeme of lexer.lex(source))
	*     yield* parser.next(lexeme)
	*   yield* parser.end()
	* }
	*
	* const src: string = ...
	* const lexer = new Lexer()
	* for (const token of parse(src, lexer)) {
	*   // token: Token
	* }
	* ```
	*/
	var Parser = class {
		/**
		* @param onNewLine - If defined, called separately with the start position of
		*   each new line (in `parse()`, including the start of input).
		*/
		constructor(onNewLine) {
			/** If true, space and sequence indicators count as indentation */
			this.atNewLine = true;
			/** If true, next token is a scalar value */
			this.atScalar = false;
			/** Current indentation level */
			this.indent = 0;
			/** Current offset since the start of parsing */
			this.offset = 0;
			/** On the same line with a block map key */
			this.onKeyLine = false;
			/** Top indicates the node that's currently being built */
			this.stack = [];
			/** The source of the current token, set in parse() */
			this.source = "";
			/** The type of the current token, set in parse() */
			this.type = "";
			this.lexer = new lexer.Lexer();
			this.onNewLine = onNewLine;
		}
		/**
		* Parse `source` as a YAML stream.
		* If `incomplete`, a part of the last line may be left as a buffer for the next call.
		*
		* Errors are not thrown, but yielded as `{ type: 'error', message }` tokens.
		*
		* @returns A generator of tokens representing each directive, document, and other structure.
		*/
		*parse(source, incomplete = false) {
			if (this.onNewLine && this.offset === 0) this.onNewLine(0);
			for (const lexeme of this.lexer.lex(source, incomplete)) yield* this.next(lexeme);
			if (!incomplete) yield* this.end();
		}
		/**
		* Advance the parser by the `source` of one lexical token.
		*/
		*next(source) {
			this.source = source;
			if (node_process.env.LOG_TOKENS) console.log("|", cst.prettyToken(source));
			if (this.atScalar) {
				this.atScalar = false;
				yield* this.step();
				this.offset += source.length;
				return;
			}
			const type = cst.tokenType(source);
			if (!type) {
				const message = `Not a YAML token: ${source}`;
				yield* this.pop({
					type: "error",
					offset: this.offset,
					message,
					source
				});
				this.offset += source.length;
			} else if (type === "scalar") {
				this.atNewLine = false;
				this.atScalar = true;
				this.type = "scalar";
			} else {
				this.type = type;
				yield* this.step();
				switch (type) {
					case "newline":
						this.atNewLine = true;
						this.indent = 0;
						if (this.onNewLine) this.onNewLine(this.offset + source.length);
						break;
					case "space":
						if (this.atNewLine && source[0] === " ") this.indent += source.length;
						break;
					case "explicit-key-ind":
					case "map-value-ind":
					case "seq-item-ind":
						if (this.atNewLine) this.indent += source.length;
						break;
					case "doc-mode":
					case "flow-error-end": return;
					default: this.atNewLine = false;
				}
				this.offset += source.length;
			}
		}
		/** Call at end of input to push out any remaining constructions */
		*end() {
			while (this.stack.length > 0) yield* this.pop();
		}
		get sourceToken() {
			return {
				type: this.type,
				offset: this.offset,
				indent: this.indent,
				source: this.source
			};
		}
		*step() {
			const top = this.peek(1);
			if (this.type === "doc-end" && top?.type !== "doc-end") {
				while (this.stack.length > 0) yield* this.pop();
				this.stack.push({
					type: "doc-end",
					offset: this.offset,
					source: this.source
				});
				return;
			}
			if (!top) return yield* this.stream();
			switch (top.type) {
				case "document": return yield* this.document(top);
				case "alias":
				case "scalar":
				case "single-quoted-scalar":
				case "double-quoted-scalar": return yield* this.scalar(top);
				case "block-scalar": return yield* this.blockScalar(top);
				case "block-map": return yield* this.blockMap(top);
				case "block-seq": return yield* this.blockSequence(top);
				case "flow-collection": return yield* this.flowCollection(top);
				case "doc-end": return yield* this.documentEnd(top);
			}
			/* istanbul ignore next should not happen */
			yield* this.pop();
		}
		peek(n) {
			return this.stack[this.stack.length - n];
		}
		*pop(error) {
			const token = error ?? this.stack.pop();
			/* istanbul ignore if should not happen */
			if (!token) yield {
				type: "error",
				offset: this.offset,
				source: "",
				message: "Tried to pop an empty stack"
			};
			else if (this.stack.length === 0) yield token;
			else {
				const top = this.peek(1);
				if (token.type === "block-scalar") token.indent = "indent" in top ? top.indent : 0;
				else if (token.type === "flow-collection" && top.type === "document") token.indent = 0;
				if (token.type === "flow-collection") fixFlowSeqItems(token);
				switch (top.type) {
					case "document":
						top.value = token;
						break;
					case "block-scalar":
						top.props.push(token);
						break;
					case "block-map": {
						const it = top.items[top.items.length - 1];
						if (it.value) {
							top.items.push({
								start: [],
								key: token,
								sep: []
							});
							this.onKeyLine = true;
							return;
						} else if (it.sep) it.value = token;
						else {
							Object.assign(it, {
								key: token,
								sep: []
							});
							this.onKeyLine = !it.explicitKey;
							return;
						}
						break;
					}
					case "block-seq": {
						const it = top.items[top.items.length - 1];
						if (it.value) top.items.push({
							start: [],
							value: token
						});
						else it.value = token;
						break;
					}
					case "flow-collection": {
						const it = top.items[top.items.length - 1];
						if (!it || it.value) top.items.push({
							start: [],
							key: token,
							sep: []
						});
						else if (it.sep) it.value = token;
						else Object.assign(it, {
							key: token,
							sep: []
						});
						return;
					}
					/* istanbul ignore next should not happen */
					default:
						yield* this.pop();
						yield* this.pop(token);
				}
				if ((top.type === "document" || top.type === "block-map" || top.type === "block-seq") && (token.type === "block-map" || token.type === "block-seq")) {
					const last = token.items[token.items.length - 1];
					if (last && !last.sep && !last.value && last.start.length > 0 && findNonEmptyIndex(last.start) === -1 && (token.indent === 0 || last.start.every((st) => st.type !== "comment" || st.indent < token.indent))) {
						if (top.type === "document") top.end = last.start;
						else top.items.push({ start: last.start });
						token.items.splice(-1, 1);
					}
				}
			}
		}
		*stream() {
			switch (this.type) {
				case "directive-line":
					yield {
						type: "directive",
						offset: this.offset,
						source: this.source
					};
					return;
				case "byte-order-mark":
				case "space":
				case "comment":
				case "newline":
					yield this.sourceToken;
					return;
				case "doc-mode":
				case "doc-start": {
					const doc = {
						type: "document",
						offset: this.offset,
						start: []
					};
					if (this.type === "doc-start") doc.start.push(this.sourceToken);
					this.stack.push(doc);
					return;
				}
			}
			yield {
				type: "error",
				offset: this.offset,
				message: `Unexpected ${this.type} token in YAML stream`,
				source: this.source
			};
		}
		*document(doc) {
			if (doc.value) return yield* this.lineEnd(doc);
			switch (this.type) {
				case "doc-start":
					if (findNonEmptyIndex(doc.start) !== -1) {
						yield* this.pop();
						yield* this.step();
					} else doc.start.push(this.sourceToken);
					return;
				case "anchor":
				case "tag":
				case "space":
				case "comment":
				case "newline":
					doc.start.push(this.sourceToken);
					return;
			}
			const bv = this.startBlockValue(doc);
			if (bv) this.stack.push(bv);
			else yield {
				type: "error",
				offset: this.offset,
				message: `Unexpected ${this.type} token in YAML document`,
				source: this.source
			};
		}
		*scalar(scalar) {
			if (this.type === "map-value-ind") {
				const start = getFirstKeyStartProps(getPrevProps(this.peek(2)));
				let sep;
				if (scalar.end) {
					sep = scalar.end;
					sep.push(this.sourceToken);
					delete scalar.end;
				} else sep = [this.sourceToken];
				const map = {
					type: "block-map",
					offset: scalar.offset,
					indent: scalar.indent,
					items: [{
						start,
						key: scalar,
						sep
					}]
				};
				this.onKeyLine = true;
				this.stack[this.stack.length - 1] = map;
			} else yield* this.lineEnd(scalar);
		}
		*blockScalar(scalar) {
			switch (this.type) {
				case "space":
				case "comment":
				case "newline":
					scalar.props.push(this.sourceToken);
					return;
				case "scalar":
					scalar.source = this.source;
					this.atNewLine = true;
					this.indent = 0;
					if (this.onNewLine) {
						let nl = this.source.indexOf("\n") + 1;
						while (nl !== 0) {
							this.onNewLine(this.offset + nl);
							nl = this.source.indexOf("\n", nl) + 1;
						}
					}
					yield* this.pop();
					break;
				/* istanbul ignore next should not happen */
				default:
					yield* this.pop();
					yield* this.step();
			}
		}
		*blockMap(map) {
			const it = map.items[map.items.length - 1];
			switch (this.type) {
				case "newline":
					this.onKeyLine = false;
					if (it.value) {
						const end = "end" in it.value ? it.value.end : void 0;
						if ((Array.isArray(end) ? end[end.length - 1] : void 0)?.type === "comment") end?.push(this.sourceToken);
						else map.items.push({ start: [this.sourceToken] });
					} else if (it.sep) it.sep.push(this.sourceToken);
					else it.start.push(this.sourceToken);
					return;
				case "space":
				case "comment":
					if (it.value) map.items.push({ start: [this.sourceToken] });
					else if (it.sep) it.sep.push(this.sourceToken);
					else {
						if (this.atIndentedComment(it.start, map.indent)) {
							const end = map.items[map.items.length - 2]?.value?.end;
							if (Array.isArray(end)) {
								arrayPushArray(end, it.start);
								end.push(this.sourceToken);
								map.items.pop();
								return;
							}
						}
						it.start.push(this.sourceToken);
					}
					return;
			}
			if (this.indent >= map.indent) {
				const atMapIndent = !this.onKeyLine && this.indent === map.indent;
				const atNextItem = atMapIndent && (it.sep || it.explicitKey) && this.type !== "seq-item-ind";
				let start = [];
				if (atNextItem && it.sep && !it.value) {
					const nl = [];
					for (let i = 0; i < it.sep.length; ++i) {
						const st = it.sep[i];
						switch (st.type) {
							case "newline":
								nl.push(i);
								break;
							case "space": break;
							case "comment":
								if (st.indent > map.indent) nl.length = 0;
								break;
							default: nl.length = 0;
						}
					}
					if (nl.length >= 2) start = it.sep.splice(nl[1]);
				}
				switch (this.type) {
					case "anchor":
					case "tag":
						if (atNextItem || it.value) {
							start.push(this.sourceToken);
							map.items.push({ start });
							this.onKeyLine = true;
						} else if (it.sep) it.sep.push(this.sourceToken);
						else it.start.push(this.sourceToken);
						return;
					case "explicit-key-ind":
						if (!it.sep && !it.explicitKey) {
							it.start.push(this.sourceToken);
							it.explicitKey = true;
						} else if (atNextItem || it.value) {
							start.push(this.sourceToken);
							map.items.push({
								start,
								explicitKey: true
							});
						} else this.stack.push({
							type: "block-map",
							offset: this.offset,
							indent: this.indent,
							items: [{
								start: [this.sourceToken],
								explicitKey: true
							}]
						});
						this.onKeyLine = true;
						return;
					case "map-value-ind":
						if (it.explicitKey) {
							if (!it.sep) {
								if (includesToken(it.start, "newline")) Object.assign(it, {
									key: null,
									sep: [this.sourceToken]
								});
								else {
									const start = getFirstKeyStartProps(it.start);
									this.stack.push({
										type: "block-map",
										offset: this.offset,
										indent: this.indent,
										items: [{
											start,
											key: null,
											sep: [this.sourceToken]
										}]
									});
								}
							} else if (it.value) map.items.push({
								start: [],
								key: null,
								sep: [this.sourceToken]
							});
							else if (includesToken(it.sep, "map-value-ind")) this.stack.push({
								type: "block-map",
								offset: this.offset,
								indent: this.indent,
								items: [{
									start,
									key: null,
									sep: [this.sourceToken]
								}]
							});
							else if (isFlowToken(it.key) && !includesToken(it.sep, "newline")) {
								const start = getFirstKeyStartProps(it.start);
								const key = it.key;
								const sep = it.sep;
								sep.push(this.sourceToken);
								delete it.key;
								delete it.sep;
								this.stack.push({
									type: "block-map",
									offset: this.offset,
									indent: this.indent,
									items: [{
										start,
										key,
										sep
									}]
								});
							} else if (start.length > 0) it.sep = it.sep.concat(start, this.sourceToken);
							else it.sep.push(this.sourceToken);
						} else if (!it.sep) Object.assign(it, {
							key: null,
							sep: [this.sourceToken]
						});
						else if (it.value || atNextItem) map.items.push({
							start,
							key: null,
							sep: [this.sourceToken]
						});
						else if (includesToken(it.sep, "map-value-ind")) this.stack.push({
							type: "block-map",
							offset: this.offset,
							indent: this.indent,
							items: [{
								start: [],
								key: null,
								sep: [this.sourceToken]
							}]
						});
						else it.sep.push(this.sourceToken);
						this.onKeyLine = true;
						return;
					case "alias":
					case "scalar":
					case "single-quoted-scalar":
					case "double-quoted-scalar": {
						const fs = this.flowScalar(this.type);
						if (atNextItem || it.value) {
							map.items.push({
								start,
								key: fs,
								sep: []
							});
							this.onKeyLine = true;
						} else if (it.sep) this.stack.push(fs);
						else {
							Object.assign(it, {
								key: fs,
								sep: []
							});
							this.onKeyLine = true;
						}
						return;
					}
					default: {
						const bv = this.startBlockValue(map);
						if (bv) {
							if (bv.type === "block-seq") {
								if (!it.explicitKey && it.sep && !includesToken(it.sep, "newline")) {
									yield* this.pop({
										type: "error",
										offset: this.offset,
										message: "Unexpected block-seq-ind on same line with key",
										source: this.source
									});
									return;
								}
							} else if (atMapIndent) map.items.push({ start });
							this.stack.push(bv);
							return;
						}
					}
				}
			}
			yield* this.pop();
			yield* this.step();
		}
		*blockSequence(seq) {
			const it = seq.items[seq.items.length - 1];
			switch (this.type) {
				case "newline":
					if (it.value) {
						const end = "end" in it.value ? it.value.end : void 0;
						if ((Array.isArray(end) ? end[end.length - 1] : void 0)?.type === "comment") end?.push(this.sourceToken);
						else seq.items.push({ start: [this.sourceToken] });
					} else it.start.push(this.sourceToken);
					return;
				case "space":
				case "comment":
					if (it.value) seq.items.push({ start: [this.sourceToken] });
					else {
						if (this.atIndentedComment(it.start, seq.indent)) {
							const end = seq.items[seq.items.length - 2]?.value?.end;
							if (Array.isArray(end)) {
								arrayPushArray(end, it.start);
								end.push(this.sourceToken);
								seq.items.pop();
								return;
							}
						}
						it.start.push(this.sourceToken);
					}
					return;
				case "anchor":
				case "tag":
					if (it.value || this.indent <= seq.indent) break;
					it.start.push(this.sourceToken);
					return;
				case "seq-item-ind":
					if (this.indent !== seq.indent) break;
					if (it.value || includesToken(it.start, "seq-item-ind")) seq.items.push({ start: [this.sourceToken] });
					else it.start.push(this.sourceToken);
					return;
			}
			if (this.indent > seq.indent) {
				const bv = this.startBlockValue(seq);
				if (bv) {
					this.stack.push(bv);
					return;
				}
			}
			yield* this.pop();
			yield* this.step();
		}
		*flowCollection(fc) {
			const it = fc.items[fc.items.length - 1];
			if (this.type === "flow-error-end") {
				let top;
				do {
					yield* this.pop();
					top = this.peek(1);
				} while (top?.type === "flow-collection");
			} else if (fc.end.length === 0) {
				switch (this.type) {
					case "comma":
					case "explicit-key-ind":
						if (!it || it.sep) fc.items.push({ start: [this.sourceToken] });
						else it.start.push(this.sourceToken);
						return;
					case "map-value-ind":
						if (!it || it.value) fc.items.push({
							start: [],
							key: null,
							sep: [this.sourceToken]
						});
						else if (it.sep) it.sep.push(this.sourceToken);
						else Object.assign(it, {
							key: null,
							sep: [this.sourceToken]
						});
						return;
					case "space":
					case "comment":
					case "newline":
					case "anchor":
					case "tag":
						if (!it || it.value) fc.items.push({ start: [this.sourceToken] });
						else if (it.sep) it.sep.push(this.sourceToken);
						else it.start.push(this.sourceToken);
						return;
					case "alias":
					case "scalar":
					case "single-quoted-scalar":
					case "double-quoted-scalar": {
						const fs = this.flowScalar(this.type);
						if (!it || it.value) fc.items.push({
							start: [],
							key: fs,
							sep: []
						});
						else if (it.sep) this.stack.push(fs);
						else Object.assign(it, {
							key: fs,
							sep: []
						});
						return;
					}
					case "flow-map-end":
					case "flow-seq-end":
						fc.end.push(this.sourceToken);
						return;
				}
				const bv = this.startBlockValue(fc);
				/* istanbul ignore else should not happen */
				if (bv) this.stack.push(bv);
				else {
					yield* this.pop();
					yield* this.step();
				}
			} else {
				const parent = this.peek(2);
				if (parent.type === "block-map" && (this.type === "map-value-ind" && parent.indent === fc.indent || this.type === "newline" && !parent.items[parent.items.length - 1].sep)) {
					yield* this.pop();
					yield* this.step();
				} else if (this.type === "map-value-ind" && parent.type !== "flow-collection") {
					const start = getFirstKeyStartProps(getPrevProps(parent));
					fixFlowSeqItems(fc);
					const sep = fc.end.splice(1, fc.end.length);
					sep.push(this.sourceToken);
					const map = {
						type: "block-map",
						offset: fc.offset,
						indent: fc.indent,
						items: [{
							start,
							key: fc,
							sep
						}]
					};
					this.onKeyLine = true;
					this.stack[this.stack.length - 1] = map;
				} else yield* this.lineEnd(fc);
			}
		}
		flowScalar(type) {
			if (this.onNewLine) {
				let nl = this.source.indexOf("\n") + 1;
				while (nl !== 0) {
					this.onNewLine(this.offset + nl);
					nl = this.source.indexOf("\n", nl) + 1;
				}
			}
			return {
				type,
				offset: this.offset,
				indent: this.indent,
				source: this.source
			};
		}
		startBlockValue(parent) {
			switch (this.type) {
				case "alias":
				case "scalar":
				case "single-quoted-scalar":
				case "double-quoted-scalar": return this.flowScalar(this.type);
				case "block-scalar-header": return {
					type: "block-scalar",
					offset: this.offset,
					indent: this.indent,
					props: [this.sourceToken],
					source: ""
				};
				case "flow-map-start":
				case "flow-seq-start": return {
					type: "flow-collection",
					offset: this.offset,
					indent: this.indent,
					start: this.sourceToken,
					items: [],
					end: []
				};
				case "seq-item-ind": return {
					type: "block-seq",
					offset: this.offset,
					indent: this.indent,
					items: [{ start: [this.sourceToken] }]
				};
				case "explicit-key-ind": {
					this.onKeyLine = true;
					const start = getFirstKeyStartProps(getPrevProps(parent));
					start.push(this.sourceToken);
					return {
						type: "block-map",
						offset: this.offset,
						indent: this.indent,
						items: [{
							start,
							explicitKey: true
						}]
					};
				}
				case "map-value-ind": {
					this.onKeyLine = true;
					const start = getFirstKeyStartProps(getPrevProps(parent));
					return {
						type: "block-map",
						offset: this.offset,
						indent: this.indent,
						items: [{
							start,
							key: null,
							sep: [this.sourceToken]
						}]
					};
				}
			}
			return null;
		}
		atIndentedComment(start, indent) {
			if (this.type !== "comment") return false;
			if (this.indent <= indent) return false;
			return start.every((st) => st.type === "newline" || st.type === "space");
		}
		*documentEnd(docEnd) {
			if (this.type !== "doc-mode") {
				if (docEnd.end) docEnd.end.push(this.sourceToken);
				else docEnd.end = [this.sourceToken];
				if (this.type === "newline") yield* this.pop();
			}
		}
		*lineEnd(token) {
			switch (this.type) {
				case "comma":
				case "doc-start":
				case "doc-end":
				case "flow-seq-end":
				case "flow-map-end":
				case "map-value-ind":
					yield* this.pop();
					yield* this.step();
					break;
				case "newline": this.onKeyLine = false;
				default:
					if (token.end) token.end.push(this.sourceToken);
					else token.end = [this.sourceToken];
					if (this.type === "newline") yield* this.pop();
			}
		}
	};
	exports.Parser = Parser;
}));
// node_modules/yaml/dist/public-api.js
var require_public_api = /* @__PURE__ */ __commonJSMin(((exports) => {
	var composer = require_composer();
	var Document = require_Document();
	var errors = require_errors();
	var log = require_log();
	var identity = require_identity();
	var lineCounter = require_line_counter();
	var parser = require_parser();
	function parseOptions(options) {
		const prettyErrors = options.prettyErrors !== false;
		return {
			lineCounter: options.lineCounter || prettyErrors && new lineCounter.LineCounter() || null,
			prettyErrors
		};
	}
	/**
	* Parse the input as a stream of YAML documents.
	*
	* Documents should be separated from each other by `...` or `---` marker lines.
	*
	* @returns If an empty `docs` array is returned, it will be of type
	*   EmptyStream and contain additional stream information. In
	*   TypeScript, you should use `'empty' in docs` as a type guard for it.
	*/
	function parseAllDocuments(source, options = {}) {
		const { lineCounter, prettyErrors } = parseOptions(options);
		const parser$1 = new parser.Parser(lineCounter?.addNewLine);
		const composer$1 = new composer.Composer(options);
		const docs = Array.from(composer$1.compose(parser$1.parse(source)));
		if (prettyErrors && lineCounter) for (const doc of docs) {
			doc.errors.forEach(errors.prettifyError(source, lineCounter));
			doc.warnings.forEach(errors.prettifyError(source, lineCounter));
		}
		if (docs.length > 0) return docs;
		return Object.assign([], { empty: true }, composer$1.streamInfo());
	}
	/** Parse an input string into a single YAML.Document */
	function parseDocument(source, options = {}) {
		const { lineCounter, prettyErrors } = parseOptions(options);
		const parser$1 = new parser.Parser(lineCounter?.addNewLine);
		const composer$1 = new composer.Composer(options);
		let doc = null;
		for (const _doc of composer$1.compose(parser$1.parse(source), true, source.length)) if (!doc) doc = _doc;
		else if (doc.options.logLevel !== "silent") {
			doc.errors.push(new errors.YAMLParseError(_doc.range.slice(0, 2), "MULTIPLE_DOCS", "Source contains multiple documents; please use YAML.parseAllDocuments()"));
			break;
		}
		if (prettyErrors && lineCounter) {
			doc.errors.forEach(errors.prettifyError(source, lineCounter));
			doc.warnings.forEach(errors.prettifyError(source, lineCounter));
		}
		return doc;
	}
	function parse(src, reviver, options) {
		let _reviver = void 0;
		if (typeof reviver === "function") _reviver = reviver;
		else if (options === void 0 && reviver && typeof reviver === "object") options = reviver;
		const doc = parseDocument(src, options);
		if (!doc) return null;
		doc.warnings.forEach((warning) => log.warn(doc.options.logLevel, warning));
		if (doc.errors.length > 0) {
			if (doc.options.logLevel !== "silent") throw doc.errors[0];
			else doc.errors = [];
		}
		return doc.toJS(Object.assign({ reviver: _reviver }, options));
	}
	function stringify(value, replacer, options) {
		let _replacer = null;
		if (typeof replacer === "function" || Array.isArray(replacer)) _replacer = replacer;
		else if (options === void 0 && replacer) options = replacer;
		if (typeof options === "string") options = options.length;
		if (typeof options === "number") {
			const indent = Math.round(options);
			options = indent < 1 ? void 0 : indent > 8 ? { indent: 8 } : { indent };
		}
		if (value === void 0) {
			const { keepUndefined } = options ?? replacer ?? {};
			if (!keepUndefined) return void 0;
		}
		if (identity.isDocument(value) && !_replacer) return value.toString(options);
		return new Document.Document(value, _replacer, options).toString(options);
	}
	exports.parse = parse;
	exports.parseAllDocuments = parseAllDocuments;
	exports.parseDocument = parseDocument;
	exports.stringify = stringify;
}));
// src/utils/terraformImport.ts
var import_dist = (/* @__PURE__ */ __commonJSMin(((exports) => {
	var composer = require_composer();
	var Document = require_Document();
	var Schema = require_Schema();
	var errors = require_errors();
	var Alias = require_Alias();
	var identity = require_identity();
	var Pair = require_Pair();
	var Scalar = require_Scalar();
	var YAMLMap = require_YAMLMap();
	var YAMLSeq = require_YAMLSeq();
	require_cst();
	var lexer = require_lexer();
	var lineCounter = require_line_counter();
	var parser = require_parser();
	var publicApi = require_public_api();
	var visit = require_visit();
	exports.Composer = composer.Composer;
	exports.Document = Document.Document;
	exports.Schema = Schema.Schema;
	exports.YAMLError = errors.YAMLError;
	exports.YAMLParseError = errors.YAMLParseError;
	exports.YAMLWarning = errors.YAMLWarning;
	exports.Alias = Alias.Alias;
	exports.isAlias = identity.isAlias;
	exports.isCollection = identity.isCollection;
	exports.isDocument = identity.isDocument;
	exports.isMap = identity.isMap;
	exports.isNode = identity.isNode;
	exports.isPair = identity.isPair;
	exports.isScalar = identity.isScalar;
	exports.isSeq = identity.isSeq;
	exports.Pair = Pair.Pair;
	exports.Scalar = Scalar.Scalar;
	exports.YAMLMap = YAMLMap.YAMLMap;
	exports.YAMLSeq = YAMLSeq.YAMLSeq;
	exports.Lexer = lexer.Lexer;
	exports.LineCounter = lineCounter.LineCounter;
	exports.Parser = parser.Parser;
	exports.parse = publicApi.parse;
	exports.parseAllDocuments = publicApi.parseAllDocuments;
	exports.parseDocument = publicApi.parseDocument;
	exports.stringify = publicApi.stringify;
	exports.visit = visit.visit;
	exports.visitAsync = visit.visitAsync;
})))();
const COMP_BY_ID$1 = new Map(CATALOG_COMPONENTS.map((c) => [c.id, c]));
const RESOURCE_MAP = {
	aws_route53_zone: {
		catalogId: "aws-route53",
		tier: 10,
		isPublicEntry: true
	},
	aws_route53_record: {
		catalogId: "aws-route53",
		tier: 10,
		isPublicEntry: true
	},
	aws_cloudfront_distribution: {
		catalogId: "aws-cloudfront",
		tier: 20,
		isPublicEntry: true
	},
	aws_wafv2_web_acl: {
		catalogId: "firewall",
		providerOverride: "aws",
		defaultSublabel: "AWS WAFv2",
		tier: 20
	},
	aws_waf_web_acl: {
		catalogId: "firewall",
		providerOverride: "aws",
		defaultSublabel: "AWS WAF",
		tier: 20
	},
	aws_lb: {
		catalogId: "load-balancer",
		providerOverride: "aws",
		defaultSublabel: "AWS ALB / NLB",
		tier: 30,
		isPublicEntry: true
	},
	aws_alb: {
		catalogId: "load-balancer",
		providerOverride: "aws",
		defaultSublabel: "AWS ALB",
		tier: 30,
		isPublicEntry: true
	},
	aws_elb: {
		catalogId: "load-balancer",
		providerOverride: "aws",
		defaultSublabel: "Classic ELB",
		tier: 30,
		isPublicEntry: true
	},
	aws_apigatewayv2_api: {
		catalogId: "aws-apigw",
		tier: 30,
		isPublicEntry: true
	},
	aws_api_gateway_rest_api: {
		catalogId: "aws-apigw",
		tier: 30,
		isPublicEntry: true
	},
	aws_cognito_user_pool: {
		catalogId: "aws-cognito",
		tier: 35,
		isAsyncTarget: true
	},
	aws_instance: {
		catalogId: "aws-ec2",
		tier: 40
	},
	aws_launch_template: {
		catalogId: "aws-ec2",
		defaultSublabel: "Launch Template",
		tier: 40
	},
	aws_autoscaling_group: {
		catalogId: "aws-ec2",
		defaultSublabel: "Auto Scaling",
		tier: 40
	},
	aws_lambda_function: {
		catalogId: "aws-lambda",
		tier: 40
	},
	aws_ecs_cluster: {
		catalogId: "aws-ecs",
		defaultSublabel: "ECS Cluster",
		tier: 40
	},
	aws_ecs_service: {
		catalogId: "aws-ecs",
		defaultSublabel: "ECS Service",
		tier: 40
	},
	aws_eks_cluster: {
		catalogId: "aws-eks",
		tier: 40
	},
	aws_eks_node_group: {
		catalogId: "aws-eks",
		defaultSublabel: "EKS Node Group",
		tier: 42
	},
	aws_sqs_queue: {
		catalogId: "aws-sqs",
		tier: 50,
		isAsyncTarget: true
	},
	aws_sns_topic: {
		catalogId: "aws-sns",
		tier: 50,
		isAsyncTarget: true
	},
	aws_kinesis_stream: {
		catalogId: "aws-kinesis",
		tier: 50,
		isAsyncTarget: true
	},
	aws_kinesis_firehose_delivery_stream: {
		catalogId: "aws-kinesis",
		defaultSublabel: "Firehose",
		tier: 50,
		isAsyncTarget: true
	},
	aws_elasticache_cluster: {
		catalogId: "aws-elasticache",
		tier: 60,
		isAsyncTarget: true
	},
	aws_elasticache_replication_group: {
		catalogId: "aws-elasticache",
		tier: 60,
		isAsyncTarget: true
	},
	aws_db_instance: {
		catalogId: "aws-rds",
		tier: 60
	},
	aws_rds_cluster: {
		catalogId: "aws-rds",
		defaultSublabel: "Aurora Cluster",
		tier: 60
	},
	aws_dynamodb_table: {
		catalogId: "aws-dynamodb",
		tier: 60
	},
	aws_s3_bucket: {
		catalogId: "aws-s3",
		tier: 60
	},
	aws_ecr_repository: {
		catalogId: "container-registry",
		providerOverride: "aws",
		defaultSublabel: "Amazon ECR",
		tier: 65,
		isAsyncTarget: true
	},
	aws_secretsmanager_secret: {
		catalogId: "secrets-vault",
		providerOverride: "aws",
		defaultSublabel: "Secrets Manager",
		tier: 65,
		isAsyncTarget: true
	},
	google_dns_managed_zone: {
		catalogId: "dns",
		providerOverride: "gcp",
		defaultSublabel: "Cloud DNS",
		tier: 10,
		isPublicEntry: true
	},
	google_compute_security_policy: {
		catalogId: "gcp-armor",
		tier: 20
	},
	google_compute_global_forwarding_rule: {
		catalogId: "gcp-lb",
		tier: 30,
		isPublicEntry: true
	},
	google_compute_url_map: {
		catalogId: "gcp-lb",
		defaultSublabel: "URL Map LB",
		tier: 30,
		isPublicEntry: true
	},
	google_compute_backend_service: {
		catalogId: "gcp-lb",
		defaultSublabel: "Backend Service",
		tier: 32
	},
	google_cloud_run_v2_service: {
		catalogId: "gcp-cloudrun",
		tier: 40,
		isPublicEntry: true
	},
	google_cloud_run_service: {
		catalogId: "gcp-cloudrun",
		tier: 40,
		isPublicEntry: true
	},
	google_cloudfunctions2_function: {
		catalogId: "gcp-functions",
		tier: 40
	},
	google_cloudfunctions_function: {
		catalogId: "gcp-functions",
		tier: 40
	},
	google_container_cluster: {
		catalogId: "gcp-gke",
		tier: 40
	},
	google_compute_instance: {
		catalogId: "server",
		providerOverride: "gcp",
		defaultSublabel: "Compute Engine",
		tier: 40
	},
	google_compute_instance_group_manager: {
		catalogId: "server",
		providerOverride: "gcp",
		defaultSublabel: "Managed IG",
		tier: 40
	},
	google_pubsub_topic: {
		catalogId: "gcp-pubsub",
		tier: 50,
		isAsyncTarget: true
	},
	google_pubsub_subscription: {
		catalogId: "gcp-pubsub",
		defaultSublabel: "Pub/Sub Sub",
		tier: 52,
		isAsyncTarget: true
	},
	google_redis_instance: {
		catalogId: "gcp-memorystore",
		tier: 60,
		isAsyncTarget: true
	},
	google_sql_database_instance: {
		catalogId: "gcp-cloudsql",
		tier: 60
	},
	google_storage_bucket: {
		catalogId: "gcp-gcs",
		tier: 60
	},
	google_bigquery_dataset: {
		catalogId: "gcp-bigquery",
		tier: 60
	},
	google_bigquery_table: {
		catalogId: "gcp-bigquery",
		tier: 60
	},
	google_artifact_registry_repository: {
		catalogId: "container-registry",
		providerOverride: "gcp",
		defaultSublabel: "Artifact Registry",
		tier: 65,
		isAsyncTarget: true
	},
	google_secret_manager_secret: {
		catalogId: "secrets-vault",
		providerOverride: "gcp",
		defaultSublabel: "Secret Manager",
		tier: 65,
		isAsyncTarget: true
	},
	azurerm_dns_zone: {
		catalogId: "dns",
		providerOverride: "azure",
		defaultSublabel: "Azure DNS",
		tier: 10,
		isPublicEntry: true
	},
	azurerm_cdn_frontdoor_profile: {
		catalogId: "azure-frontdoor",
		tier: 20,
		isPublicEntry: true
	},
	azurerm_frontdoor: {
		catalogId: "azure-frontdoor",
		tier: 20,
		isPublicEntry: true
	},
	azurerm_lb: {
		catalogId: "load-balancer",
		providerOverride: "azure",
		defaultSublabel: "Azure LB",
		tier: 30,
		isPublicEntry: true
	},
	azurerm_application_gateway: {
		catalogId: "load-balancer",
		providerOverride: "azure",
		defaultSublabel: "App Gateway",
		tier: 30,
		isPublicEntry: true
	},
	azurerm_linux_virtual_machine: {
		catalogId: "azure-vm",
		tier: 40
	},
	azurerm_windows_virtual_machine: {
		catalogId: "azure-vm",
		tier: 40
	},
	azurerm_virtual_machine: {
		catalogId: "azure-vm",
		tier: 40
	},
	azurerm_linux_virtual_machine_scale_set: {
		catalogId: "azure-vm",
		defaultSublabel: "VM Scale Set",
		tier: 40
	},
	azurerm_linux_function_app: {
		catalogId: "azure-functions",
		tier: 40
	},
	azurerm_windows_function_app: {
		catalogId: "azure-functions",
		tier: 40
	},
	azurerm_function_app: {
		catalogId: "azure-functions",
		tier: 40
	},
	azurerm_kubernetes_cluster: {
		catalogId: "azure-aks",
		tier: 40
	},
	azurerm_servicebus_namespace: {
		catalogId: "azure-servicebus",
		tier: 50,
		isAsyncTarget: true
	},
	azurerm_servicebus_queue: {
		catalogId: "azure-servicebus",
		tier: 50,
		isAsyncTarget: true
	},
	azurerm_servicebus_topic: {
		catalogId: "azure-servicebus",
		tier: 50,
		isAsyncTarget: true
	},
	azurerm_redis_cache: {
		catalogId: "cache",
		providerOverride: "azure",
		defaultSublabel: "Azure Redis",
		tier: 60,
		isAsyncTarget: true
	},
	azurerm_mssql_server: {
		catalogId: "azure-sql",
		tier: 60
	},
	azurerm_mssql_database: {
		catalogId: "azure-sql",
		tier: 60
	},
	azurerm_postgresql_flexible_server: {
		catalogId: "azure-sql",
		defaultSublabel: "Azure Postgres",
		tier: 60
	},
	azurerm_mysql_flexible_server: {
		catalogId: "azure-sql",
		defaultSublabel: "Azure MySQL",
		tier: 60
	},
	azurerm_cosmosdb_account: {
		catalogId: "azure-cosmos",
		tier: 60
	},
	azurerm_storage_account: {
		catalogId: "azure-blob",
		tier: 60
	},
	azurerm_container_registry: {
		catalogId: "container-registry",
		providerOverride: "azure",
		defaultSublabel: "Azure ACR",
		tier: 65,
		isAsyncTarget: true
	},
	azurerm_key_vault: {
		catalogId: "secrets-vault",
		providerOverride: "azure",
		defaultSublabel: "Key Vault",
		tier: 65,
		isAsyncTarget: true
	},
	cloudflare_zone: {
		catalogId: "dns",
		providerOverride: "cloudflare",
		defaultSublabel: "CF DNS Zone",
		tier: 10,
		isPublicEntry: true
	},
	cloudflare_record: {
		catalogId: "dns",
		providerOverride: "cloudflare",
		defaultSublabel: "CF DNS Record",
		tier: 10,
		isPublicEntry: true
	},
	cloudflare_zero_trust_tunnel_cloudflared: {
		catalogId: "cf-tunnel",
		tier: 20,
		isPublicEntry: true
	},
	cloudflare_tunnel: {
		catalogId: "cf-tunnel",
		tier: 20,
		isPublicEntry: true
	},
	cloudflare_ruleset: {
		catalogId: "cf-tunnel",
		defaultSublabel: "CF WAF Rules",
		tier: 20
	},
	cloudflare_worker_script: {
		catalogId: "cf-workers",
		tier: 35,
		isPublicEntry: true
	},
	cloudflare_workers_script: {
		catalogId: "cf-workers",
		tier: 35,
		isPublicEntry: true
	},
	cloudflare_r2_bucket: {
		catalogId: "cf-r2",
		tier: 60
	},
	cloudflare_d1_database: {
		catalogId: "cf-d1",
		tier: 60
	},
	cloudflare_workers_kv_namespace: {
		catalogId: "cf-kv",
		tier: 60,
		isAsyncTarget: true
	}
};
const CONTAINER_RESOURCE_TYPES = /* @__PURE__ */ new Set([
	"aws_vpc",
	"aws_subnet",
	"google_compute_network",
	"google_compute_subnetwork",
	"azurerm_virtual_network",
	"azurerm_subnet",
	"azurerm_resource_group"
]);
const GLUE_RESOURCE_TYPES = /* @__PURE__ */ new Set([
	"aws_lb_target_group",
	"aws_lb_listener",
	"aws_lb_listener_rule",
	"aws_lb_target_group_attachment",
	"aws_db_subnet_group",
	"aws_elasticache_subnet_group",
	"aws_security_group",
	"aws_security_group_rule",
	"aws_vpc_security_group_ingress_rule",
	"aws_vpc_security_group_egress_rule",
	"aws_route_table",
	"aws_route_table_association",
	"aws_internet_gateway",
	"aws_nat_gateway",
	"aws_eip",
	"aws_iam_role",
	"aws_iam_policy",
	"aws_iam_role_policy",
	"aws_iam_role_policy_attachment",
	"aws_iam_instance_profile",
	"aws_apigatewayv2_integration",
	"aws_apigatewayv2_route",
	"aws_apigatewayv2_stage",
	"aws_api_gateway_resource",
	"aws_api_gateway_method",
	"aws_api_gateway_integration",
	"aws_api_gateway_deployment",
	"aws_lambda_permission",
	"aws_lambda_event_source_mapping",
	"aws_sns_topic_subscription",
	"aws_s3_bucket_notification",
	"aws_s3_bucket_policy",
	"aws_s3_bucket_versioning",
	"aws_s3_bucket_public_access_block",
	"aws_s3_bucket_server_side_encryption_configuration",
	"aws_wafv2_web_acl_association",
	"aws_ecs_task_definition",
	"aws_cloudwatch_log_group",
	"aws_cloudwatch_event_rule",
	"aws_cloudwatch_event_target",
	"google_vpc_access_connector",
	"google_compute_firewall",
	"google_compute_router",
	"google_compute_router_nat",
	"google_compute_global_address",
	"google_compute_target_https_proxy",
	"google_compute_target_http_proxy",
	"google_compute_region_network_endpoint_group",
	"google_project_iam_member",
	"google_service_account",
	"google_cloud_run_service_iam_member",
	"google_cloud_run_v2_service_iam_member",
	"azurerm_network_interface",
	"azurerm_network_security_group",
	"azurerm_subnet_network_security_group_association",
	"azurerm_public_ip",
	"azurerm_service_plan",
	"azurerm_storage_container",
	"azurerm_role_assignment"
]);
const RESERVED_REF_ROOTS = /* @__PURE__ */ new Set([
	"var",
	"local",
	"each",
	"count",
	"self",
	"path",
	"terraform",
	"data",
	"module",
	"true",
	"false",
	"null"
]);
function sanitizeId$1(raw) {
	return raw.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "") || "item";
}
function createIdAllocator$1() {
	const used = /* @__PURE__ */ new Set();
	return (preferred) => {
		if (!used.has(preferred)) {
			used.add(preferred);
			return preferred;
		}
		let suffix = 2;
		while (used.has(`${preferred}-${suffix}`)) suffix++;
		const unique = `${preferred}-${suffix}`;
		used.add(unique);
		return unique;
	};
}
function truncateText(text, maxLen = 36) {
	if (text.length <= maxLen) return text;
	return `${text.slice(0, maxLen - 1)}…`;
}
function humanizeTfName(name) {
	return name.replace(/[_-]+/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase()).trim();
}
/**
* Strips HCL comments (#, //, /* ... *\/) while preserving string literals and heredocs.
*/
function stripHclComments(input) {
	let out = "";
	let i = 0;
	const len = input.length;
	while (i < len) {
		const ch = input[i];
		const next = input[i + 1];
		if (ch === "\"") {
			out += ch;
			i++;
			while (i < len) {
				const c = input[i];
				out += c;
				if (c === "\\" && i + 1 < len) {
					out += input[i + 1];
					i += 2;
					continue;
				}
				i++;
				if (c === "\"") break;
			}
			continue;
		}
		if (ch === "<" && next === "<") {
			const hm = input.slice(i).match(/^<<-?([A-Za-z_][A-Za-z0-9_]*)[ \t]*\r?\n/);
			if (hm) {
				const marker = hm[1];
				out += hm[0];
				i += hm[0].length;
				const endRe = new RegExp(`^[ \\t]*${marker}[ \\t]*(?:\\r?\\n|$)`, "m");
				const tail = input.slice(i);
				const endMatch = endRe.exec(tail);
				if (endMatch) {
					const sliceLen = endMatch.index + endMatch[0].length;
					out += tail.slice(0, sliceLen);
					i += sliceLen;
				} else {
					out += tail;
					i = len;
				}
				continue;
			}
		}
		if (ch === "#" || ch === "/" && next === "/") {
			while (i < len && input[i] !== "\n") i++;
			continue;
		}
		if (ch === "/" && next === "*") {
			i += 2;
			while (i < len && !(input[i] === "*" && input[i + 1] === "/")) {
				if (input[i] === "\n") out += "\n";
				i++;
			}
			i += 2;
			continue;
		}
		out += ch;
		i++;
	}
	return out;
}
/**
* Extracts top-level HCL blocks (resource, data, module, provider, variable, locals, terraform).
*/
function parseTopLevelHclBlocks(raw) {
	const src = stripHclComments(raw);
	const blocks = [];
	let i = 0;
	const len = src.length;
	const skipWs = () => {
		while (i < len && /\s/.test(src[i])) i++;
	};
	const readIdent = () => {
		const start = i;
		while (i < len && /[A-Za-z0-9_-]/.test(src[i])) i++;
		return src.slice(start, i);
	};
	const readQuoted = () => {
		i++;
		let val = "";
		while (i < len) {
			const c = src[i];
			if (c === "\\" && i + 1 < len) {
				val += src[i + 1];
				i += 2;
				continue;
			}
			if (c === "\"") {
				i++;
				break;
			}
			val += c;
			i++;
		}
		return val;
	};
	const readBracedBody = () => {
		i++;
		const start = i;
		let depth = 1;
		while (i < len && depth > 0) {
			const c = src[i];
			if (c === "\"") {
				i++;
				while (i < len) {
					if (src[i] === "\\" && i + 1 < len) {
						i += 2;
						continue;
					}
					if (src[i] === "\"") {
						i++;
						break;
					}
					i++;
				}
				continue;
			}
			if (c === "{") depth++;
			else if (c === "}") {
				depth--;
				if (depth === 0) {
					const body = src.slice(start, i);
					i++;
					return body;
				}
			}
			i++;
		}
		return src.slice(start, i);
	};
	while (i < len) {
		skipWs();
		if (i >= len) break;
		const keyword = readIdent();
		if (!keyword) {
			i++;
			continue;
		}
		const labels = [];
		while (i < len) {
			skipWs();
			if (src[i] === "\"") labels.push(readQuoted());
			else if (src[i] === "{") {
				const body = readBracedBody();
				blocks.push({
					keyword,
					labels,
					body
				});
				break;
			} else if (src[i] === "=") {
				while (i < len && src[i] !== "\n") i++;
				break;
			} else if (/[A-Za-z0-9_-]/.test(src[i])) labels.push(readIdent());
			else {
				i++;
				break;
			}
		}
	}
	return blocks;
}
function extractStringAttr(body, attrName, varDefaults) {
	const strRe = new RegExp(`(?:^|\\n)[ \\t]*${attrName}[ \\t]*=[ \\t]*"([^"\\n]*)"`);
	const sm = body.match(strRe);
	if (sm) return sm[1].trim();
	const listRe = new RegExp(`(?:^|\\n)[ \\t]*${attrName}[ \\t]*=[ \\t]*\\[[ \\t\\n]*"([^"\\n]*)"`);
	const lm = body.match(listRe);
	if (lm) return lm[1].trim();
	const varRe = new RegExp(`(?:^|\\n)[ \\t]*${attrName}[ \\t]*=[ \\t]*var\\.([A-Za-z0-9_-]+)`);
	const vm = body.match(varRe);
	if (vm && varDefaults.has(vm[1])) return varDefaults.get(vm[1]);
}
function extractBoolAttr(body, attrName) {
	const re = new RegExp(`(?:^|\\n)[ \\t]*${attrName}[ \\t]*=[ \\t]*(true|false)\\b`);
	const m = body.match(re);
	if (!m) return void 0;
	return m[1] === "true";
}
function extractNumberAttr(body, attrName) {
	const re = new RegExp(`(?:^|\\n)[ \\t]*${attrName}[ \\t]*=[ \\t]*([0-9]+)\\b`);
	const m = body.match(re);
	if (!m) return void 0;
	const num = Number(m[1]);
	return Number.isFinite(num) ? num : void 0;
}
function extractTagName(body, varDefaults) {
	const tagsBlock = body.match(/\btags\s*=?\s*\{([\s\S]*?)\}/);
	if (!tagsBlock) return void 0;
	return extractStringAttr(tagsBlock[1], "Name", varDefaults) ?? extractStringAttr(tagsBlock[1], "name", varDefaults);
}
/**
* Extracts all `<resource_type>.<resource_name>` references from an HCL block body
* (including inside `${...}` interpolations and `data.<type>.<name>` references).
*/
function extractResourceRefs(body) {
	const refs = /* @__PURE__ */ new Set();
	const dataRe = /\bdata\.([a-z][a-z0-9_]*)\.([A-Za-z0-9_-]+)\b/g;
	let m;
	while ((m = dataRe.exec(body)) !== null) refs.add(`data.${m[1]}.${m[2]}`);
	const modRe = /\bmodule\.([A-Za-z0-9_-]+)\b/g;
	while ((m = modRe.exec(body)) !== null) refs.add(`module.${m[1]}`);
	const resRe = /\b([a-z][a-z0-9_]*_[a-z0-9_]+)\.([A-Za-z0-9_-]+)\b/g;
	while ((m = resRe.exec(body)) !== null) {
		if (RESERVED_REF_ROOTS.has(m[1])) continue;
		refs.add(`${m[1]}.${m[2]}`);
	}
	return [...refs];
}
function inferProviderFromType(tfType) {
	if (tfType.startsWith("aws_")) return "aws";
	if (tfType.startsWith("google_")) return "gcp";
	if (tfType.startsWith("azurerm_")) return "azure";
	if (tfType.startsWith("cloudflare_")) return "cloudflare";
	if (tfType.startsWith("kubernetes_") || tfType.startsWith("helm_")) return "k8s";
	return "generic";
}
function classifyTerraformModule(source, name) {
	const s = `${source} ${name}`.toLowerCase();
	if (s.includes("vpc") || s.includes("network")) return {
		kind: "group",
		groupKind: "vpc",
		colorTheme: "indigo"
	};
	if (s.includes("eks")) return {
		kind: "node",
		spec: {
			catalogId: "aws-eks",
			tier: 40
		}
	};
	if (s.includes("gke")) return {
		kind: "node",
		spec: {
			catalogId: "gcp-gke",
			tier: 40
		}
	};
	if (s.includes("aks")) return {
		kind: "node",
		spec: {
			catalogId: "azure-aks",
			tier: 40
		}
	};
	if (s.includes("rds") || s.includes("aurora")) return {
		kind: "node",
		spec: {
			catalogId: "aws-rds",
			tier: 60
		}
	};
	if (s.includes("cloudsql") || s.includes("sql")) return {
		kind: "node",
		spec: {
			catalogId: "database",
			tier: 60
		}
	};
	if (s.includes("s3")) return {
		kind: "node",
		spec: {
			catalogId: "aws-s3",
			tier: 60
		}
	};
	if (s.includes("gcs") || s.includes("storage")) return {
		kind: "node",
		spec: {
			catalogId: "storage",
			tier: 60
		}
	};
	if (s.includes("alb") || s.includes("elb") || s.includes("load-bal")) return {
		kind: "node",
		spec: {
			catalogId: "load-balancer",
			tier: 30,
			isPublicEntry: true
		}
	};
	if (s.includes("cloudfront") || s.includes("cdn")) return {
		kind: "node",
		spec: {
			catalogId: "aws-cloudfront",
			tier: 20,
			isPublicEntry: true
		}
	};
	if (s.includes("lambda")) return {
		kind: "node",
		spec: {
			catalogId: "aws-lambda",
			tier: 40
		}
	};
	if (s.includes("ecs")) return {
		kind: "node",
		spec: {
			catalogId: "aws-ecs",
			tier: 40
		}
	};
	if (s.includes("redis") || s.includes("elasticache") || s.includes("cache")) return {
		kind: "node",
		spec: {
			catalogId: "cache",
			tier: 60,
			isAsyncTarget: true
		}
	};
	if (s.includes("sqs") || s.includes("pubsub") || s.includes("kafka") || s.includes("queue")) return {
		kind: "node",
		spec: {
			catalogId: "queue",
			tier: 50,
			isAsyncTarget: true
		}
	};
	return {
		kind: "node",
		spec: {
			catalogId: "server",
			defaultSublabel: "Terraform Module",
			tier: 40
		}
	};
}
function makeCatalogNode$1(params) {
	const comp = COMP_BY_ID$1.get(params.catalogId) ?? COMP_BY_ID$1.get("server");
	const label = params.label.trim() || comp.label;
	const stackCount = normalizeStackCount(params.stackCount);
	return {
		id: params.id,
		type: comp.id,
		provider: params.providerOverride ?? comp.provider,
		label,
		sublabel: truncateText(params.sublabel ?? comp.defaultSublabel),
		iconKey: comp.iconKey,
		x: 0,
		y: 0,
		width: computeSafeNodeWidth(label, 184),
		height: 76,
		colorTheme: comp.colorTheme,
		seed: params.seed,
		...stackCount > 1 ? { stackCount } : {},
		...params.parentId ? { parentId: params.parentId } : {}
	};
}
/**
* Heuristic check to distinguish Terraform HCL from YAML before attempting YAML parsing.
*/
function looksLikeTerraformHcl(raw) {
	const stripped = stripHclComments(raw);
	return /(?:^|\n)\s*resource\s+"[a-z][a-z0-9_]+"\s+"[A-Za-z0-9_-]+"\s*\{/.test(stripped) || /(?:^|\n)\s*module\s+"[A-Za-z0-9_-]+"\s*\{/.test(stripped) || /(?:^|\n)\s*terraform\s*\{/.test(stripped) || /(?:^|\n)\s*provider\s+"[a-z][a-z0-9_-]+"\s*\{/.test(stripped);
}
/**
* Parses Terraform HCL (`.tf`) definitions for AWS, GCP, Azure, and Cloudflare into a laid-out
* InfraSketch v2 `DiagramDocument`.
*/
function importTerraformHcl(rawHcl, options = {}) {
	if (!rawHcl.trim()) return {
		ok: false,
		error: "Konten Terraform (.tf) kosong."
	};
	const blocks = parseTopLevelHclBlocks(rawHcl);
	if (blocks.length === 0) return {
		ok: false,
		error: "Tidak ditemukan blok Terraform HCL (resource / module) yang valid."
	};
	const warnings = [];
	const varDefaults = /* @__PURE__ */ new Map();
	const providerRegions = /* @__PURE__ */ new Map();
	for (const b of blocks) if (b.keyword === "variable" && b.labels[0]) {
		const def = extractStringAttr(b.body, "default", varDefaults);
		if (def !== void 0) varDefaults.set(b.labels[0], def);
	} else if (b.keyword === "provider" && b.labels[0]) {
		const reg = extractStringAttr(b.body, "region", varDefaults) ?? extractStringAttr(b.body, "location", varDefaults);
		if (reg) providerRegions.set(b.labels[0], reg);
	}
	const allocGroupId = createIdAllocator$1();
	const allocNodeId = createIdAllocator$1();
	const allocEdgeId = createIdAllocator$1();
	let seed = 3101;
	const entities = /* @__PURE__ */ new Map();
	const resourceBlocks = [];
	const moduleBlocks = [];
	const glueBlocks = [];
	for (const b of blocks) if (b.keyword === "resource" && b.labels.length >= 2) {
		const [tfType, tfName] = b.labels;
		const key = `${tfType}.${tfName}`;
		const ent = {
			key,
			tfType,
			tfName,
			body: b.body,
			refs: extractResourceRefs(b.body)
		};
		entities.set(key, ent);
		if (GLUE_RESOURCE_TYPES.has(tfType)) glueBlocks.push(ent);
		else resourceBlocks.push(ent);
	} else if (b.keyword === "data" && b.labels.length >= 2) {
		const [tfType, tfName] = b.labels;
		const key = `data.${tfType}.${tfName}`;
		const ent = {
			key,
			tfType,
			tfName,
			body: b.body,
			refs: extractResourceRefs(b.body),
			isData: true
		};
		entities.set(key, ent);
		if (CONTAINER_RESOURCE_TYPES.has(tfType)) resourceBlocks.push(ent);
	} else if (b.keyword === "module" && b.labels.length >= 1) {
		const tfName = b.labels[0];
		const key = `module.${tfName}`;
		const ent = {
			key,
			tfType: "module",
			tfName,
			body: b.body,
			refs: extractResourceRefs(b.body)
		};
		entities.set(key, ent);
		moduleBlocks.push(ent);
	}
	if (resourceBlocks.length === 0 && moduleBlocks.length === 0) return {
		ok: false,
		error: "Tidak ditemukan blok `resource` atau `module` Terraform untuk dijadikan diagram."
	};
	const allReferencedKeys = /* @__PURE__ */ new Set();
	for (const ent of [
		...resourceBlocks,
		...moduleBlocks,
		...glueBlocks
	]) for (const r of ent.refs) allReferencedKeys.add(r);
	const groups = [];
	const nodes = [];
	const edges = [];
	const keyToGroupId = /* @__PURE__ */ new Map();
	const keyToGroupKind = /* @__PURE__ */ new Map();
	const keyToNodeId = /* @__PURE__ */ new Map();
	const keyToSpec = /* @__PURE__ */ new Map();
	const containerEntities = resourceBlocks.filter((e) => CONTAINER_RESOURCE_TYPES.has(e.tfType) && (!e.isData || allReferencedKeys.has(e.key)));
	for (const mod of moduleBlocks) {
		const classified = classifyTerraformModule(extractStringAttr(mod.body, "source", varDefaults) ?? "", mod.tfName);
		if (classified.kind === "group") {
			const gid = allocGroupId(`grp-${sanitizeId$1(mod.tfName)}`);
			const cidr = extractStringAttr(mod.body, "cidr", varDefaults) ?? extractStringAttr(mod.body, "cidr_block", varDefaults);
			groups.push({
				id: gid,
				kind: classified.groupKind,
				label: truncateText(humanizeTfName(mod.tfName), 22),
				meta: cidr ?? "module",
				x: 0,
				y: 0,
				width: 520,
				height: 340,
				colorTheme: classified.colorTheme,
				seed: seed++
			});
			keyToGroupId.set(mod.key, gid);
			keyToGroupKind.set(mod.key, classified.groupKind);
		}
	}
	const containerOrder = (tfType) => {
		if (tfType === "azurerm_resource_group") return 0;
		if (tfType === "aws_vpc" || tfType === "google_compute_network" || tfType === "azurerm_virtual_network") return 1;
		return 2;
	};
	containerEntities.sort((a, b) => containerOrder(a.tfType) - containerOrder(b.tfType));
	for (const ent of containerEntities) {
		const tagName = extractTagName(ent.body, varDefaults);
		const explicitName = extractStringAttr(ent.body, "name", varDefaults);
		const labelBase = tagName || explicitName || humanizeTfName(ent.tfName);
		const gid = allocGroupId(`grp-${sanitizeId$1(ent.tfName)}`);
		let kind = "vpc";
		let colorTheme = "indigo";
		let meta = "";
		if (ent.tfType === "azurerm_resource_group") {
			kind = "az";
			colorTheme = "slate";
			meta = extractStringAttr(ent.body, "location", varDefaults) ?? "Resource Group";
		} else if (ent.tfType === "aws_vpc" || ent.tfType === "google_compute_network" || ent.tfType === "azurerm_virtual_network") {
			kind = "vpc";
			colorTheme = "indigo";
			meta = extractStringAttr(ent.body, "cidr_block", varDefaults) ?? extractStringAttr(ent.body, "address_space", varDefaults) ?? providerRegions.get("aws") ?? providerRegions.get("google") ?? "VPC";
		} else {
			const isPublic = extractBoolAttr(ent.body, "map_public_ip_on_launch") === true || /\bpublic\b/i.test(`${ent.tfName} ${labelBase}`);
			kind = isPublic ? "subnet-public" : "subnet-private";
			colorTheme = isPublic ? "sky" : "emerald";
			const cidr = extractStringAttr(ent.body, "cidr_block", varDefaults) ?? extractStringAttr(ent.body, "ip_cidr_range", varDefaults) ?? extractStringAttr(ent.body, "address_prefixes", varDefaults);
			const az = extractStringAttr(ent.body, "availability_zone", varDefaults) ?? extractStringAttr(ent.body, "region", varDefaults);
			meta = cidr || az || (isPublic ? "public" : "private");
		}
		let parentId;
		for (const ref of ent.refs) {
			const refGid = keyToGroupId.get(ref);
			const refKind = keyToGroupKind.get(ref);
			if (!refGid || !refKind) continue;
			if (kind.startsWith("subnet-") && refKind === "vpc") {
				parentId = refGid;
				break;
			}
			if (kind === "vpc" && refKind === "az") {
				parentId = refGid;
				break;
			}
		}
		groups.push({
			id: gid,
			kind,
			label: truncateText(labelBase, 22),
			meta: truncateText(meta, 26),
			x: 0,
			y: 0,
			width: kind === "vpc" ? 520 : 320,
			height: kind === "vpc" ? 340 : 220,
			colorTheme,
			seed: seed++,
			...parentId ? { parentId } : {}
		});
		keyToGroupId.set(ent.key, gid);
		keyToGroupKind.set(ent.key, kind);
	}
	const glueRefMap = /* @__PURE__ */ new Map();
	for (const g of glueBlocks) glueRefMap.set(g.key, g.refs);
	const findContainerParent = (refs) => {
		const queue = [...refs];
		const visited = new Set(queue);
		let bestSubnet;
		let bestVpc;
		let bestAz;
		while (queue.length > 0) {
			const cur = queue.shift();
			const gid = keyToGroupId.get(cur);
			const gKind = keyToGroupKind.get(cur);
			if (gid && gKind) {
				if (gKind.startsWith("subnet-") && !bestSubnet) bestSubnet = gid;
				else if (gKind === "vpc" && !bestVpc) bestVpc = gid;
				else if (gKind === "az" && !bestAz) bestAz = gid;
			}
			const nextRefs = glueRefMap.get(cur);
			if (nextRefs) {
				for (const nr of nextRefs) if (!visited.has(nr)) {
					visited.add(nr);
					queue.push(nr);
				}
			}
		}
		return bestSubnet ?? bestVpc ?? bestAz;
	};
	const componentEntities = resourceBlocks.filter((e) => !CONTAINER_RESOURCE_TYPES.has(e.tfType) && !e.isData);
	for (const ent of componentEntities) {
		const mapped = RESOURCE_MAP[ent.tfType];
		if (!mapped) {
			warnings.push(`Resource Terraform "${ent.tfType}.${ent.tfName}" tidak dipetakan dan dilewati.`);
			continue;
		}
		const tagName = extractTagName(ent.body, varDefaults);
		const explicitName = extractStringAttr(ent.body, "function_name", varDefaults) ?? extractStringAttr(ent.body, "cluster_name", varDefaults) ?? extractStringAttr(ent.body, "bucket", varDefaults) ?? extractStringAttr(ent.body, "identifier", varDefaults) ?? extractStringAttr(ent.body, "name", varDefaults);
		const label = truncateText(tagName || explicitName || humanizeTfName(ent.tfName), 22);
		const sublabelDetail = extractStringAttr(ent.body, "instance_type", varDefaults) ?? extractStringAttr(ent.body, "instance_class", varDefaults) ?? extractStringAttr(ent.body, "machine_type", varDefaults) ?? extractStringAttr(ent.body, "size", varDefaults) ?? extractStringAttr(ent.body, "runtime", varDefaults) ?? extractStringAttr(ent.body, "engine", varDefaults) ?? extractStringAttr(ent.body, "database_version", varDefaults) ?? extractStringAttr(ent.body, "node_type", varDefaults) ?? extractStringAttr(ent.body, "sku_name", varDefaults) ?? extractStringAttr(ent.body, "load_balancer_type", varDefaults);
		const countVal = extractNumberAttr(ent.body, "count") ?? extractNumberAttr(ent.body, "desired_count");
		const stackCount = countVal && countVal > 1 ? Math.min(99, countVal) : void 0;
		const parentId = findContainerParent(ent.refs);
		const nid = allocNodeId(`node-${sanitizeId$1(ent.tfName)}`);
		nodes.push(makeCatalogNode$1({
			id: nid,
			catalogId: mapped.catalogId,
			label,
			sublabel: sublabelDetail || mapped.defaultSublabel,
			seed: seed++,
			stackCount,
			parentId,
			providerOverride: mapped.providerOverride ?? inferProviderFromType(ent.tfType)
		}));
		keyToNodeId.set(ent.key, nid);
		keyToSpec.set(ent.key, mapped);
	}
	for (const mod of moduleBlocks) {
		if (keyToGroupId.has(mod.key)) continue;
		const source = extractStringAttr(mod.body, "source", varDefaults) ?? "";
		const classified = classifyTerraformModule(source, mod.tfName);
		if (classified.kind !== "node") continue;
		const nid = allocNodeId(`node-${sanitizeId$1(mod.tfName)}`);
		const parentId = findContainerParent(mod.refs);
		nodes.push(makeCatalogNode$1({
			id: nid,
			catalogId: classified.spec.catalogId,
			label: truncateText(humanizeTfName(mod.tfName), 22),
			sublabel: classified.spec.defaultSublabel ?? (source ? truncateText(source.split("/").slice(-2).join("/"), 28) : void 0),
			seed: seed++,
			parentId
		}));
		keyToNodeId.set(mod.key, nid);
		keyToSpec.set(mod.key, classified.spec);
	}
	if (groups.length === 0 && nodes.length === 0) return {
		ok: false,
		error: "Tidak ada resource Terraform yang dikenali (AWS, GCP, Azure, atau Cloudflare) untuk digambar."
	};
	const edgeKeys = /* @__PURE__ */ new Set();
	const addEdge = (srcId, srcKind, tgtId, tgtKind, label, lineStyle, colorTheme) => {
		if (srcId === tgtId && srcKind === tgtKind) return;
		const pairKey = `${srcKind}:${srcId}->${tgtKind}:${tgtId}`;
		const revKey = `${tgtKind}:${tgtId}->${srcKind}:${srcId}`;
		if (edgeKeys.has(pairKey) || edgeKeys.has(revKey)) return;
		edgeKeys.add(pairKey);
		edges.push({
			id: allocEdgeId("edge-tf"),
			sourceId: srcId,
			sourceKind: srcKind,
			sourceAnchor: "right",
			targetId: tgtId,
			targetKind: tgtKind,
			targetAnchor: "left",
			label,
			lineStyle,
			routing: "curved",
			arrowHead: "end",
			colorTheme,
			seed: seed++
		});
	};
	const connectResourceKeys = (keyA, keyB, overrideLabel, forceDashed) => {
		const idA = keyToNodeId.get(keyA);
		const idB = keyToNodeId.get(keyB);
		if (!idA || !idB || idA === idB) return;
		const specA = keyToSpec.get(keyA);
		const specB = keyToSpec.get(keyB);
		const tierA = specA?.tier ?? 40;
		const tierB = specB?.tier ?? 40;
		let srcKey = keyA;
		let tgtKey = keyB;
		if (tierA > tierB) {
			srcKey = keyB;
			tgtKey = keyA;
		}
		const srcId = keyToNodeId.get(srcKey);
		const tgtId = keyToNodeId.get(tgtKey);
		const tgtSpec = keyToSpec.get(tgtKey);
		const srcSpec = keyToSpec.get(srcKey);
		const isDashed = Boolean(forceDashed || tgtSpec?.isAsyncTarget || srcSpec?.isAsyncTarget);
		const label = overrideLabel ?? (tgtSpec?.isAsyncTarget ? "Async" : (srcSpec?.tier ?? 40) <= 30 ? "HTTPS" : "");
		const color = isDashed ? "amber" : (srcSpec?.tier ?? 40) <= 30 ? "violet" : "slate";
		addEdge(srcId, "node", tgtId, "node", label, isDashed ? "dashed" : "solid", color);
	};
	for (const ent of [...componentEntities, ...moduleBlocks]) {
		if (!keyToNodeId.has(ent.key)) continue;
		for (const ref of ent.refs) if (keyToNodeId.has(ref)) connectResourceKeys(ent.key, ref);
	}
	const glueConnectedNodes = (startGlueKey) => {
		const found = /* @__PURE__ */ new Set();
		const queue = [startGlueKey];
		const visited = /* @__PURE__ */ new Set([startGlueKey]);
		while (queue.length > 0) {
			const cur = queue.shift();
			const refs = glueRefMap.get(cur) ?? [];
			for (const r of refs) if (keyToNodeId.has(r)) found.add(r);
			else if (glueRefMap.has(r) && !visited.has(r)) {
				visited.add(r);
				queue.push(r);
			}
		}
		for (const other of glueBlocks) if (other.refs.includes(startGlueKey)) {
			for (const r of other.refs) if (keyToNodeId.has(r)) found.add(r);
		}
		return [...found];
	};
	for (const glue of glueBlocks) {
		if (glue.tfType.includes("subnet_group") || glue.tfType.includes("security_group") || glue.tfType.includes("route_table") || glue.tfType.includes("iam_") || glue.tfType.includes("role_assignment") || glue.tfType.includes("network_interface")) continue;
		const touched = glueConnectedNodes(glue.key);
		if (touched.length < 2) continue;
		const isEventGlue = glue.tfType.includes("event_source_mapping") || glue.tfType.includes("subscription") || glue.tfType.includes("notification") || glue.tfType.includes("event_target");
		const isInvokeGlue = glue.tfType.includes("integration") || glue.tfType.includes("route");
		for (let i = 0; i < touched.length; i++) for (let j = i + 1; j < touched.length; j++) connectResourceKeys(touched[i], touched[j], isEventGlue ? "Trigger" : isInvokeGlue ? "Invoke" : void 0, isEventGlue);
	}
	const publicEntries = [...keyToNodeId.entries()].filter(([k]) => keyToSpec.get(k)?.isPublicEntry).sort((a, b) => (keyToSpec.get(a[0])?.tier ?? 40) - (keyToSpec.get(b[0])?.tier ?? 40));
	if (publicEntries.length > 0) {
		const minTier = keyToSpec.get(publicEntries[0][0])?.tier ?? 30;
		const outermost = publicEntries.filter(([k]) => (keyToSpec.get(k)?.tier ?? 40) === minTier);
		const clientId = allocNodeId("node-client");
		nodes.unshift(makeCatalogNode$1({
			id: clientId,
			catalogId: "client",
			label: "Client / Web",
			sublabel: "External Traffic",
			seed: seed++
		}));
		for (const [, targetNodeId] of outermost) addEdge(clientId, "node", targetNodeId, "node", "HTTPS", "solid", "violet");
	}
	const detectedProviders = new Set(nodes.map((n) => n.provider).filter((p) => p !== "generic"));
	const providerTitle = detectedProviders.size === 1 ? `${[...detectedProviders][0].toUpperCase()} Terraform Architecture` : "Terraform Cloud Architecture";
	return {
		ok: true,
		doc: autoLayoutDiagram({
			version: 2,
			title: options.title?.trim() || providerTitle,
			updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
			groups,
			nodes,
			texts: [],
			edges
		}, {
			direction: options.direction ?? "LR",
			updateAnchors: true
		}),
		detectedFormat: "terraform",
		warnings
	};
}
// src/utils/iacImport.ts
function isRecord(val) {
	return Boolean(val && typeof val === "object" && !Array.isArray(val));
}
function sanitizeId(raw) {
	return raw.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "") || "item";
}
function createIdAllocator() {
	const used = /* @__PURE__ */ new Set();
	return (preferred) => {
		if (!used.has(preferred)) {
			used.add(preferred);
			return preferred;
		}
		let suffix = 2;
		while (used.has(`${preferred}-${suffix}`)) suffix++;
		const unique = `${preferred}-${suffix}`;
		used.add(unique);
		return unique;
	};
}
function formatImageTag(image) {
	if (typeof image !== "string" || !image.trim()) return "";
	const cleaned = image.trim();
	const slashIdx = cleaned.lastIndexOf("/");
	return slashIdx >= 0 ? cleaned.slice(slashIdx + 1) : cleaned;
}
function formatPortsSummary(ports) {
	if (!Array.isArray(ports) || ports.length === 0) return "";
	const labels = [];
	for (const entry of ports.slice(0, 3)) if (typeof entry === "string" || typeof entry === "number") {
		const str = String(entry).split("/")[0];
		const hostPort = str.includes(":") ? str.split(":")[0] : str;
		if (hostPort) labels.push(`:${hostPort}`);
	} else if (isRecord(entry)) {
		const pub = entry.published ?? entry.target;
		if (pub !== void 0) labels.push(`:${String(pub)}`);
	}
	if (labels.length === 0) return "";
	const extra = ports.length > 3 ? ` +${ports.length - 3}` : "";
	return `${labels.join(",")}${extra}`;
}
function extractComposeEnvServiceRefs(rawEnv, knownServices, selfName) {
	const values = [];
	if (Array.isArray(rawEnv)) {
		for (const item of rawEnv) if (typeof item === "string") values.push(item);
	} else if (isRecord(rawEnv)) {
		for (const v of Object.values(rawEnv)) if (typeof v === "string") values.push(v);
	}
	const refs = /* @__PURE__ */ new Set();
	const urlRe = /(?:postgres(?:ql)?|mysql|mariadb|redis(?:s)?|mongodb(?:\+srv)?|amqps?|http|https):\/\/(?:[^/@\s]+@)?([a-zA-Z0-9._-]+)(?:[:/]|$)/gi;
	for (const val of values) {
		let match;
		urlRe.lastIndex = 0;
		while ((match = urlRe.exec(val)) !== null) {
			const host = match[1];
			if (host && host !== selfName && knownServices.has(host)) refs.add(host);
		}
	}
	return [...refs];
}
function truncateSublabel(text, maxLen = 36) {
	if (text.length <= maxLen) return text;
	return `${text.slice(0, maxLen - 1)}…`;
}
const COMP_BY_ID = new Map(CATALOG_COMPONENTS.map((c) => [c.id, c]));
function makeCatalogNode(params) {
	const comp = COMP_BY_ID.get(params.catalogId) ?? COMP_BY_ID.get("server");
	const label = params.label.trim() || comp.label;
	const stackCount = normalizeStackCount(params.stackCount);
	return {
		id: params.id,
		type: comp.id,
		provider: params.providerOverride ?? comp.provider,
		label,
		sublabel: truncateSublabel(params.sublabel ?? comp.defaultSublabel),
		iconKey: params.iconKeyOverride ?? comp.iconKey,
		x: 0,
		y: 0,
		width: computeSafeNodeWidth(label, 184),
		height: 76,
		colorTheme: params.colorThemeOverride ?? comp.colorTheme,
		seed: params.seed,
		...stackCount > 1 ? { stackCount } : {},
		parentId: params.parentId
	};
}
function classifyComposeService(name, image) {
	const hint = `${name} ${image}`.toLowerCase();
	if (/(postgres|pgvector|postgis|mysql|mariadb|cockroach|timescale|clickhouse|mssql|oracle)/.test(hint)) return { catalogId: "database" };
	if (/(mongo|cassandra|scylla|couchdb|dynamo|arangodb)/.test(hint)) return {
		catalogId: "database",
		iconKey: "nosql",
		colorTheme: "indigo"
	};
	if (/(redis|valkey|memcached|dragonfly|keydb)/.test(hint)) return { catalogId: "cache" };
	if (/(rabbit|kafka|redpanda|nats|activemq|pulsar|mosquitto|emqx)/.test(hint)) return { catalogId: "queue" };
	if (/(nginx|traefik|caddy|haproxy|envoy|kong|apisix|ingress|proxy)/.test(hint)) return { catalogId: "load-balancer" };
	if (/(minio|localstack|garage|seaweedfs)/.test(hint)) return { catalogId: "storage" };
	return { catalogId: "server" };
}
function parseComposeNetworksForService(rawNetworks) {
	if (Array.isArray(rawNetworks)) return rawNetworks.filter((n) => typeof n === "string" && n.trim().length > 0);
	if (isRecord(rawNetworks)) return Object.keys(rawNetworks);
	return [];
}
function parseComposeDependsOn(rawDeps) {
	if (Array.isArray(rawDeps)) return rawDeps.filter((d) => typeof d === "string" && d.trim().length > 0);
	if (isRecord(rawDeps)) return Object.keys(rawDeps);
	return [];
}
function importDockerCompose(composeDoc, options, warnings) {
	const rawServices = composeDoc.services;
	if (!isRecord(rawServices) || Object.keys(rawServices).length === 0) return {
		ok: false,
		error: "Docker Compose tidak memiliki blok \"services\" yang valid."
	};
	let seed = 1001;
	const allocGroupId = createIdAllocator();
	const allocNodeId = createIdAllocator();
	const serviceEntries = Object.entries(rawServices).filter(([, v]) => isRecord(v));
	const rawNetworks = isRecord(composeDoc.networks) ? composeDoc.networks : {};
	const rawTopVolumes = isRecord(composeDoc.volumes) ? composeDoc.volumes : {};
	const networkUsage = /* @__PURE__ */ new Map();
	const servicePrimaryNetwork = /* @__PURE__ */ new Map();
	for (const [svcName, svcRaw] of serviceEntries) {
		if (!isRecord(svcRaw)) continue;
		const nets = parseComposeNetworksForService(svcRaw.networks);
		if (nets.length > 0) {
			const primary = nets[0];
			servicePrimaryNetwork.set(svcName, primary);
			const list = networkUsage.get(primary) ?? [];
			list.push(svcName);
			networkUsage.set(primary, list);
		}
	}
	const groups = [];
	const networkGroupId = /* @__PURE__ */ new Map();
	const netThemes = [
		"indigo",
		"emerald",
		"sky",
		"violet"
	];
	let netIdx = 0;
	for (const [netName, members] of networkUsage.entries()) {
		if (members.length === 0) continue;
		const netCfg = rawNetworks[netName];
		const isInternal = isRecord(netCfg) && Boolean(netCfg.internal);
		const gid = allocGroupId(`grp-net-${sanitizeId(netName)}`);
		networkGroupId.set(netName, gid);
		groups.push({
			id: gid,
			kind: isInternal ? "subnet-private" : "vpc",
			label: `Network: ${netName}`,
			meta: isInternal ? "internal bridge" : "docker network",
			x: 0,
			y: 0,
			width: 480,
			height: 300,
			colorTheme: netThemes[netIdx % netThemes.length],
			seed: seed++
		});
		netIdx++;
	}
	const nodes = [];
	const serviceNodeId = /* @__PURE__ */ new Map();
	const serviceCatalogId = /* @__PURE__ */ new Map();
	const exposedServices = [];
	const volumeRefs = /* @__PURE__ */ new Map();
	for (const [svcName, svcRaw] of serviceEntries) {
		if (!isRecord(svcRaw)) continue;
		const imageStr = typeof svcRaw.image === "string" ? svcRaw.image : "";
		const buildStr = svcRaw.build ? "build" : "";
		const cls = classifyComposeService(svcName, imageStr);
		const portBadge = formatPortsSummary(svcRaw.ports);
		const imgBadge = formatImageTag(imageStr) || buildStr;
		const allNets = parseComposeNetworksForService(svcRaw.networks);
		const sublabel = [
			imgBadge,
			portBadge,
			allNets.length > 1 ? `+${allNets.length - 1} net` : ""
		].filter(Boolean).join(" · ") || "Docker Service";
		const deployCfg = isRecord(svcRaw.deploy) ? svcRaw.deploy : void 0;
		const replicas = deployCfg && typeof deployCfg.replicas === "number" ? normalizeStackCount(deployCfg.replicas) : 1;
		const nid = allocNodeId(`node-${sanitizeId(svcName)}`);
		const primaryNet = servicePrimaryNetwork.get(svcName);
		const parentId = primaryNet ? networkGroupId.get(primaryNet) : void 0;
		serviceNodeId.set(svcName, nid);
		serviceCatalogId.set(svcName, cls.catalogId);
		nodes.push(makeCatalogNode({
			id: nid,
			catalogId: cls.catalogId,
			label: svcName,
			sublabel,
			seed: seed++,
			stackCount: replicas > 1 ? replicas : void 0,
			parentId,
			iconKeyOverride: cls.iconKey,
			colorThemeOverride: cls.colorTheme
		}));
		if (portBadge) exposedServices.push({
			svcName,
			nodeId: nid,
			portLabel: portBadge
		});
		if (Array.isArray(svcRaw.volumes)) for (const volEntry of svcRaw.volumes) {
			let srcVol = "";
			if (typeof volEntry === "string") srcVol = volEntry.split(":")[0]?.trim() ?? "";
			else if (isRecord(volEntry) && volEntry.type === "volume" && typeof volEntry.source === "string") srcVol = volEntry.source.trim();
			if (srcVol && (srcVol in rawTopVolumes || !srcVol.startsWith(".") && !srcVol.startsWith("/"))) {
				const users = volumeRefs.get(srcVol) ?? [];
				if (!users.includes(svcName)) users.push(svcName);
				volumeRefs.set(srcVol, users);
			}
		}
	}
	const edges = [];
	const seenEdges = /* @__PURE__ */ new Set();
	const addEdge = (srcId, tgtId, label, lineStyle, colorTheme) => {
		if (srcId === tgtId) return;
		const key = `${srcId}->${tgtId}`;
		if (seenEdges.has(key)) return;
		seenEdges.add(key);
		edges.push({
			id: `edge-${edges.length + 1}`,
			sourceId: srcId,
			sourceKind: "node",
			sourceAnchor: "right",
			targetId: tgtId,
			targetKind: "node",
			targetAnchor: "left",
			label,
			lineStyle,
			routing: "curved",
			arrowHead: "end",
			colorTheme,
			seed: seed++
		});
	};
	for (const [volName, users] of volumeRefs.entries()) {
		if (users.length === 0) continue;
		const volId = allocNodeId(`node-vol-${sanitizeId(volName)}`);
		const firstUserNet = servicePrimaryNetwork.get(users[0]);
		const sameNet = firstUserNet && users.every((u) => servicePrimaryNetwork.get(u) === firstUserNet);
		nodes.push(makeCatalogNode({
			id: volId,
			catalogId: "storage",
			label: volName,
			sublabel: "Docker Volume",
			seed: seed++,
			parentId: sameNet ? networkGroupId.get(firstUserNet) : void 0,
			iconKeyOverride: "volume"
		}));
		for (const u of users) {
			const uid = serviceNodeId.get(u);
			if (uid) addEdge(uid, volId, "Mount", "dashed", "amber");
		}
	}
	const knownComposeServices = new Set(serviceEntries.map(([name]) => name));
	for (const [svcName, svcRaw] of serviceEntries) {
		if (!isRecord(svcRaw)) continue;
		const srcId = serviceNodeId.get(svcName);
		if (!srcId) continue;
		const deps = parseComposeDependsOn(svcRaw.depends_on);
		const links = Array.isArray(svcRaw.links) ? svcRaw.links.filter((l) => typeof l === "string").map((l) => l.split(":")[0].trim()) : [];
		const envRefs = extractComposeEnvServiceRefs(svcRaw.environment, knownComposeServices, svcName);
		for (const targetName of [
			...deps,
			...links,
			...envRefs
		]) {
			const tgtId = serviceNodeId.get(targetName);
			if (!tgtId) {
				warnings.push(`Service "${svcName}" references unknown dependency "${targetName}".`);
				continue;
			}
			const tgtCat = serviceCatalogId.get(targetName) ?? "server";
			addEdge(srcId, tgtId, tgtCat === "database" ? "SQL" : tgtCat === "cache" ? "Cache" : tgtCat === "queue" ? "Pub/Sub" : "HTTP", tgtCat === "cache" || tgtCat === "queue" || tgtCat === "storage" ? "dashed" : "solid", tgtCat === "database" ? "emerald" : tgtCat === "cache" ? "rose" : tgtCat === "queue" ? "amber" : "indigo");
		}
	}
	if (exposedServices.length > 0) {
		const clientId = allocNodeId("node-client");
		nodes.unshift(makeCatalogNode({
			id: clientId,
			catalogId: "client",
			label: "Client / Web",
			sublabel: "External Traffic",
			seed: seed++
		}));
		const proxies = exposedServices.filter((s) => serviceCatalogId.get(s.svcName) === "load-balancer");
		const targets = proxies.length > 0 ? proxies : exposedServices.slice(0, 4);
		for (const t of targets) addEdge(clientId, t.nodeId, `Port ${t.portLabel}`, "solid", "indigo");
	}
	return {
		ok: true,
		doc: autoLayoutDiagram({
			version: 2,
			title: options.title?.trim() || (typeof composeDoc.name === "string" && composeDoc.name.trim() ? composeDoc.name.trim() : "Docker Compose Stack"),
			updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
			groups,
			nodes,
			texts: [],
			edges
		}, {
			direction: options.direction ?? "LR",
			updateAnchors: true
		}),
		detectedFormat: "compose",
		warnings
	};
}
function labelsMatchSelector(selector, labels) {
	if (!selector || !labels) return false;
	const keys = Object.keys(selector);
	if (keys.length === 0) return false;
	return keys.every((k) => String(labels[k]) === String(selector[k]));
}
function extractContainerList(rawList, isInit) {
	if (!Array.isArray(rawList)) return [];
	const items = [];
	for (const c of rawList) {
		if (!isRecord(c)) continue;
		const name = typeof c.name === "string" && c.name.trim() ? c.name.trim() : isInit ? "init" : "app";
		const image = formatImageTag(c.image);
		items.push({
			name,
			image,
			isInit
		});
	}
	return items;
}
function extractWorkloadMeta(res) {
	const spec = isRecord(res.raw.spec) ? res.raw.spec : void 0;
	if (res.kind === "Pod") {
		const meta = isRecord(res.raw.metadata) ? res.raw.metadata : void 0;
		const labels = meta && isRecord(meta.labels) ? meta.labels : void 0;
		const containers = [...extractContainerList(spec?.initContainers, true), ...extractContainerList(spec?.containers, false)];
		return {
			podSpec: spec,
			podLabels: labels,
			replicas: 1,
			containers,
			sublabel: (containers.find((c) => !c.isInit)?.image ?? containers[0]?.image ?? "") || "Pod"
		};
	}
	const jobSpec = res.kind === "CronJob" && spec && isRecord(spec.jobTemplate) && isRecord(spec.jobTemplate.spec) ? spec.jobTemplate.spec : spec;
	const template = jobSpec && isRecord(jobSpec.template) ? jobSpec.template : void 0;
	const tplMeta = template && isRecord(template.metadata) ? template.metadata : void 0;
	const tplLabels = tplMeta && isRecord(tplMeta.labels) ? tplMeta.labels : void 0;
	const podSpec = template && isRecord(template.spec) ? template.spec : void 0;
	const containers = [...extractContainerList(podSpec?.initContainers, true), ...extractContainerList(podSpec?.containers, false)];
	const firstImg = containers.find((c) => !c.isInit)?.image ?? containers[0]?.image ?? "";
	const replicas = normalizeStackCount(typeof spec?.replicas === "number" ? spec.replicas : void 0);
	const cronSchedule = res.kind === "CronJob" && typeof spec?.schedule === "string" && spec.schedule.trim() ? spec.schedule.trim() : "";
	return {
		podSpec,
		podLabels: tplLabels,
		replicas,
		containers,
		sublabel: cronSchedule ? `${cronSchedule} · ${firstImg || "CronJob"}` : firstImg || res.kind
	};
}
function importKubernetesYaml(docs, options, warnings) {
	const flattened = [];
	for (const d of docs) if (d.kind === "List" && Array.isArray(d.items)) {
		for (const it of d.items) if (isRecord(it)) flattened.push(it);
	} else flattened.push(d);
	const resources = [];
	for (const doc of flattened) {
		const kind = typeof doc.kind === "string" ? doc.kind.trim() : "";
		const meta = isRecord(doc.metadata) ? doc.metadata : {};
		const name = typeof meta.name === "string" ? meta.name.trim() : "";
		if (!kind || !name) continue;
		const namespace = typeof meta.namespace === "string" && meta.namespace.trim() ? meta.namespace.trim() : "default";
		resources.push({
			kind,
			name,
			namespace,
			raw: doc
		});
	}
	if (resources.length === 0) return {
		ok: false,
		error: "Tidak ditemukan resource Kubernetes dengan metadata.name yang valid."
	};
	let seed = 2001;
	const allocGroupId = createIdAllocator();
	const allocNodeId = createIdAllocator();
	const namespaces = /* @__PURE__ */ new Set();
	for (const r of resources) if (r.kind === "Namespace") namespaces.add(r.name);
	else namespaces.add(r.namespace);
	const groups = [];
	const nsGroupId = /* @__PURE__ */ new Map();
	for (const ns of namespaces) {
		const gid = allocGroupId(`grp-ns-${sanitizeId(ns)}`);
		nsGroupId.set(ns, gid);
		groups.push({
			id: gid,
			kind: "k8s-namespace",
			label: `Namespace: ${ns}`,
			meta: ns,
			x: 0,
			y: 0,
			width: 560,
			height: 360,
			colorTheme: "indigo",
			seed: seed++
		});
	}
	const nodes = [];
	const resEndpoint = /* @__PURE__ */ new Map();
	const keyOf = (ns, cat, name) => `${ns}::${cat}::${name}`;
	const WORKLOAD_KINDS = /* @__PURE__ */ new Set([
		"Deployment",
		"StatefulSet",
		"DaemonSet",
		"ReplicaSet",
		"Pod",
		"Job",
		"CronJob"
	]);
	const workloads = [];
	const services = [];
	const ingresses = [];
	const hpas = [];
	for (const r of resources) {
		if (r.kind === "Namespace") continue;
		const parentId = nsGroupId.get(r.namespace);
		if (r.kind === "Ingress") {
			const nid = allocNodeId(`node-ing-${sanitizeId(r.namespace)}-${sanitizeId(r.name)}`);
			const spec = isRecord(r.raw.spec) ? r.raw.spec : {};
			const rules = Array.isArray(spec.rules) ? spec.rules : [];
			const firstHost = isRecord(rules[0]) && typeof rules[0].host === "string" ? rules[0].host : "";
			resEndpoint.set(keyOf(r.namespace, "Ingress", r.name), {
				id: nid,
				kind: "node"
			});
			nodes.push(makeCatalogNode({
				id: nid,
				catalogId: "k8s-ingress",
				label: r.name,
				sublabel: firstHost || "K8s Ingress",
				seed: seed++,
				parentId
			}));
			ingresses.push({
				...r,
				nodeId: nid
			});
		} else if (r.kind === "Service") {
			const nid = allocNodeId(`node-svc-${sanitizeId(r.namespace)}-${sanitizeId(r.name)}`);
			const spec = isRecord(r.raw.spec) ? r.raw.spec : {};
			const svcType = typeof spec.type === "string" ? spec.type : "ClusterIP";
			const ports = Array.isArray(spec.ports) ? spec.ports : [];
			const firstPort = isRecord(ports[0]) && ports[0].port !== void 0 ? `:${String(ports[0].port)}` : "";
			resEndpoint.set(keyOf(r.namespace, "Service", r.name), {
				id: nid,
				kind: "node"
			});
			nodes.push(makeCatalogNode({
				id: nid,
				catalogId: "k8s-service",
				label: r.name,
				sublabel: [svcType, firstPort].filter(Boolean).join(" "),
				seed: seed++,
				parentId
			}));
			services.push({
				...r,
				nodeId: nid
			});
		} else if (WORKLOAD_KINDS.has(r.kind)) {
			const meta = extractWorkloadMeta(r);
			if (meta.containers.length > 1) {
				const podBoxId = allocGroupId(`grp-pod-${sanitizeId(r.namespace)}-${sanitizeId(r.kind)}-${sanitizeId(r.name)}`);
				groups.push({
					id: podBoxId,
					kind: "k8s-pod-box",
					label: r.name,
					meta: r.kind,
					x: 0,
					y: 0,
					width: 300,
					height: 220,
					colorTheme: "sky",
					seed: seed++,
					...meta.replicas > 1 ? { stackCount: meta.replicas } : {},
					layout: "vstack",
					parentId
				});
				meta.containers.forEach((c, idx) => {
					nodes.push(makeCatalogNode({
						id: allocNodeId(`node-ctr-${sanitizeId(r.namespace)}-${sanitizeId(r.kind)}-${sanitizeId(r.name)}-${sanitizeId(c.name)}-${idx}`),
						catalogId: "k8s-container",
						label: c.name,
						sublabel: c.isInit ? `init · ${c.image || "container"}` : c.image || "container",
						seed: seed++,
						parentId: podBoxId,
						colorThemeOverride: c.isInit ? "amber" : idx === 0 ? "sky" : "violet"
					}));
				});
				if (!resEndpoint.has(keyOf(r.namespace, "Workload", r.name))) resEndpoint.set(keyOf(r.namespace, "Workload", r.name), {
					id: podBoxId,
					kind: "group"
				});
				resEndpoint.set(keyOf(r.namespace, r.kind, r.name), {
					id: podBoxId,
					kind: "group"
				});
				workloads.push({
					...r,
					endpointId: podBoxId,
					endpointKind: "group",
					podSpec: meta.podSpec,
					podLabels: meta.podLabels
				});
			} else {
				const nid = allocNodeId(`node-wl-${sanitizeId(r.namespace)}-${sanitizeId(r.kind)}-${sanitizeId(r.name)}`);
				const isDeploy = r.kind === "Deployment" || r.kind === "StatefulSet" || r.kind === "ReplicaSet";
				const imgCls = classifyComposeService(r.name, meta.sublabel);
				const useDataCls = imgCls.catalogId === "database" || imgCls.catalogId === "cache" || imgCls.catalogId === "queue";
				if (!resEndpoint.has(keyOf(r.namespace, "Workload", r.name))) resEndpoint.set(keyOf(r.namespace, "Workload", r.name), {
					id: nid,
					kind: "node"
				});
				resEndpoint.set(keyOf(r.namespace, r.kind, r.name), {
					id: nid,
					kind: "node"
				});
				nodes.push(makeCatalogNode({
					id: nid,
					catalogId: useDataCls ? imgCls.catalogId : isDeploy ? "k8s-deployment" : "k8s-pod",
					label: r.name,
					sublabel: meta.sublabel,
					seed: seed++,
					stackCount: meta.replicas > 1 ? meta.replicas : void 0,
					parentId,
					iconKeyOverride: useDataCls ? imgCls.iconKey : void 0,
					colorThemeOverride: useDataCls ? imgCls.colorTheme : void 0
				}));
				workloads.push({
					...r,
					endpointId: nid,
					endpointKind: "node",
					podSpec: meta.podSpec,
					podLabels: meta.podLabels
				});
			}
		} else if (r.kind === "HorizontalPodAutoscaler") {
			const nid = allocNodeId(`node-hpa-${sanitizeId(r.namespace)}-${sanitizeId(r.name)}`);
			const spec = isRecord(r.raw.spec) ? r.raw.spec : {};
			const minR = typeof spec.minReplicas === "number" ? spec.minReplicas : 1;
			const maxR = typeof spec.maxReplicas === "number" ? spec.maxReplicas : void 0;
			nodes.push(makeCatalogNode({
				id: nid,
				catalogId: "k8s-hpa",
				label: r.name,
				sublabel: maxR !== void 0 ? `HPA ${minR}-${maxR}x` : "HPA Autoscale",
				seed: seed++,
				parentId
			}));
			hpas.push({
				...r,
				nodeId: nid
			});
		} else if (r.kind === "ConfigMap" || r.kind === "Secret") {
			const nid = allocNodeId(`node-${r.kind === "Secret" ? "secret" : "configmap"}-${sanitizeId(r.namespace)}-${sanitizeId(r.name)}`);
			resEndpoint.set(keyOf(r.namespace, r.kind, r.name), {
				id: nid,
				kind: "node"
			});
			nodes.push(makeCatalogNode({
				id: nid,
				catalogId: r.kind === "Secret" ? "k8s-secret" : "k8s-config",
				label: r.name,
				sublabel: r.kind,
				seed: seed++,
				parentId
			}));
		} else if (r.kind === "PersistentVolumeClaim") {
			const nid = allocNodeId(`node-pvc-${sanitizeId(r.namespace)}-${sanitizeId(r.name)}`);
			const spec = isRecord(r.raw.spec) ? r.raw.spec : {};
			const resReq = isRecord(spec.resources) && isRecord(spec.resources.requests) ? spec.resources.requests : {};
			const storageSize = typeof resReq.storage === "string" ? resReq.storage : "";
			resEndpoint.set(keyOf(r.namespace, "PVC", r.name), {
				id: nid,
				kind: "node"
			});
			nodes.push(makeCatalogNode({
				id: nid,
				catalogId: "k8s-pvc",
				label: r.name,
				sublabel: storageSize ? `PVC ${storageSize}` : "PersistentVolumeClaim",
				seed: seed++,
				parentId
			}));
		} else warnings.push(`Skipped unsupported K8s kind "${r.kind}" (${r.name}).`);
	}
	const edges = [];
	const seenEdges = /* @__PURE__ */ new Set();
	const addEdge = (srcId, srcKind, tgtId, tgtKind, label, lineStyle, colorTheme) => {
		if (srcKind === tgtKind && srcId === tgtId) return;
		const key = `${srcKind}:${srcId}->${tgtKind}:${tgtId}`;
		if (seenEdges.has(key)) return;
		seenEdges.add(key);
		edges.push({
			id: `edge-${edges.length + 1}`,
			sourceId: srcId,
			sourceKind: srcKind,
			sourceAnchor: "right",
			targetId: tgtId,
			targetKind: tgtKind,
			targetAnchor: "left",
			label,
			lineStyle,
			routing: "curved",
			arrowHead: "end",
			colorTheme,
			seed: seed++
		});
	};
	for (const ing of ingresses) {
		const spec = isRecord(ing.raw.spec) ? ing.raw.spec : {};
		const rules = Array.isArray(spec.rules) ? spec.rules : [];
		const targetNames = [];
		const defBackend = isRecord(spec.defaultBackend) ? spec.defaultBackend : void 0;
		const defSvc = defBackend && isRecord(defBackend.service) ? defBackend.service : void 0;
		if (defSvc && typeof defSvc.name === "string") targetNames.push({
			svcName: defSvc.name,
			pathLabel: "HTTP"
		});
		for (const rule of rules) {
			if (!isRecord(rule) || !isRecord(rule.http) || !Array.isArray(rule.http.paths)) continue;
			for (const p of rule.http.paths) {
				if (!isRecord(p) || !isRecord(p.backend)) continue;
				const backend = p.backend;
				const svcName = isRecord(backend.service) && typeof backend.service.name === "string" ? backend.service.name : typeof backend.serviceName === "string" ? backend.serviceName : "";
				if (svcName) {
					const pathStr = typeof p.path === "string" && p.path.length <= 14 ? p.path : "HTTP";
					targetNames.push({
						svcName,
						pathLabel: pathStr
					});
				}
			}
		}
		for (const t of targetNames) {
			const tgt = resEndpoint.get(keyOf(ing.namespace, "Service", t.svcName));
			if (tgt) addEdge(ing.nodeId, "node", tgt.id, tgt.kind, t.pathLabel, "solid", "violet");
		}
	}
	for (const svc of services) {
		const spec = isRecord(svc.raw.spec) ? svc.raw.spec : {};
		const selector = isRecord(spec.selector) ? spec.selector : void 0;
		const ports = Array.isArray(spec.ports) ? spec.ports : [];
		const firstPort = isRecord(ports[0]) && ports[0].port !== void 0 ? `:${String(ports[0].port)}` : "";
		for (const wl of workloads) {
			if (wl.namespace !== svc.namespace) continue;
			if (labelsMatchSelector(selector, wl.podLabels)) addEdge(svc.nodeId, "node", wl.endpointId, wl.endpointKind, firstPort ? `TCP ${firstPort}` : "Route", "solid", "indigo");
		}
	}
	for (const hpa of hpas) {
		const spec = isRecord(hpa.raw.spec) ? hpa.raw.spec : {};
		const ref = isRecord(spec.scaleTargetRef) ? spec.scaleTargetRef : {};
		const refKind = typeof ref.kind === "string" ? ref.kind : "Deployment";
		const refName = typeof ref.name === "string" ? ref.name : "";
		if (!refName) continue;
		const tgt = resEndpoint.get(keyOf(hpa.namespace, refKind, refName)) ?? resEndpoint.get(keyOf(hpa.namespace, "Workload", refName));
		if (tgt) addEdge(hpa.nodeId, "node", tgt.id, tgt.kind, "Autoscale", "dashed", "violet");
	}
	for (const wl of workloads) {
		const { podSpec } = wl;
		if (!podSpec) continue;
		const volumes = Array.isArray(podSpec.volumes) ? podSpec.volumes : [];
		for (const vol of volumes) {
			if (!isRecord(vol)) continue;
			if (isRecord(vol.persistentVolumeClaim) && typeof vol.persistentVolumeClaim.claimName === "string") {
				const pvc = resEndpoint.get(keyOf(wl.namespace, "PVC", vol.persistentVolumeClaim.claimName));
				if (pvc) addEdge(wl.endpointId, wl.endpointKind, pvc.id, pvc.kind, "Mount", "dashed", "emerald");
			}
			if (isRecord(vol.configMap) && typeof vol.configMap.name === "string") {
				const cfg = resEndpoint.get(keyOf(wl.namespace, "ConfigMap", vol.configMap.name));
				if (cfg) addEdge(wl.endpointId, wl.endpointKind, cfg.id, cfg.kind, "Config", "dashed", "slate");
			}
			if (isRecord(vol.secret) && typeof vol.secret.secretName === "string") {
				const sec = resEndpoint.get(keyOf(wl.namespace, "Secret", vol.secret.secretName));
				if (sec) addEdge(wl.endpointId, wl.endpointKind, sec.id, sec.kind, "Secret", "dashed", "rose");
			}
		}
		const containers = Array.isArray(podSpec.containers) ? podSpec.containers : [];
		const initContainers = Array.isArray(podSpec.initContainers) ? podSpec.initContainers : [];
		for (const c of [...initContainers, ...containers]) {
			if (!isRecord(c)) continue;
			if (Array.isArray(c.envFrom)) for (const ef of c.envFrom) {
				if (!isRecord(ef)) continue;
				if (isRecord(ef.configMapRef) && typeof ef.configMapRef.name === "string") {
					const cfg = resEndpoint.get(keyOf(wl.namespace, "ConfigMap", ef.configMapRef.name));
					if (cfg) addEdge(wl.endpointId, wl.endpointKind, cfg.id, cfg.kind, "Env", "dashed", "slate");
				}
				if (isRecord(ef.secretRef) && typeof ef.secretRef.name === "string") {
					const sec = resEndpoint.get(keyOf(wl.namespace, "Secret", ef.secretRef.name));
					if (sec) addEdge(wl.endpointId, wl.endpointKind, sec.id, sec.kind, "Secret", "dashed", "rose");
				}
			}
			if (Array.isArray(c.env)) for (const ev of c.env) {
				if (!isRecord(ev) || !isRecord(ev.valueFrom)) continue;
				const vf = ev.valueFrom;
				if (isRecord(vf.configMapKeyRef) && typeof vf.configMapKeyRef.name === "string") {
					const cfg = resEndpoint.get(keyOf(wl.namespace, "ConfigMap", vf.configMapKeyRef.name));
					if (cfg) addEdge(wl.endpointId, wl.endpointKind, cfg.id, cfg.kind, "Env", "dashed", "slate");
				}
				if (isRecord(vf.secretKeyRef) && typeof vf.secretKeyRef.name === "string") {
					const sec = resEndpoint.get(keyOf(wl.namespace, "Secret", vf.secretKeyRef.name));
					if (sec) addEdge(wl.endpointId, wl.endpointKind, sec.id, sec.kind, "Secret", "dashed", "rose");
				}
			}
		}
	}
	const publicServices = services.filter((s) => {
		const spec = isRecord(s.raw.spec) ? s.raw.spec : {};
		return spec.type === "LoadBalancer" || spec.type === "NodePort";
	});
	if (ingresses.length > 0 || publicServices.length > 0) {
		const clientId = allocNodeId("node-client");
		nodes.unshift(makeCatalogNode({
			id: clientId,
			catalogId: "client",
			label: "Client / Web",
			sublabel: "External Traffic",
			seed: seed++
		}));
		const entryTargets = ingresses.length > 0 ? ingresses : publicServices;
		for (const t of entryTargets) addEdge(clientId, "node", t.nodeId, "node", "HTTPS", "solid", "violet");
	}
	return {
		ok: true,
		doc: autoLayoutDiagram({
			version: 2,
			title: options.title?.trim() || "Kubernetes Architecture",
			updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
			groups,
			nodes,
			texts: [],
			edges
		}, {
			direction: options.direction ?? "LR",
			updateAnchors: true
		}),
		detectedFormat: "k8s",
		warnings
	};
}
/**
* Parses Docker Compose, multi-document Kubernetes YAML, or Terraform HCL (`.tf`) into a laid-out
* InfraSketch v2 `DiagramDocument`.
*/
function importIacYaml(rawYaml, options = {}) {
	if (!rawYaml.trim()) return {
		ok: false,
		error: "Konten IaC / YAML kosong."
	};
	const requested = options.format ?? "auto";
	if (requested === "terraform" || requested === "auto" && looksLikeTerraformHcl(rawYaml)) return importTerraformHcl(rawYaml, {
		title: options.title,
		direction: options.direction
	});
	let parsedDocs = [];
	const warnings = [];
	try {
		const docs = (0, import_dist.parseAllDocuments)(rawYaml);
		for (const d of docs) {
			if (d.errors.length > 0) return {
				ok: false,
				error: `YAML tidak valid: ${d.errors[0].message}`
			};
			const js = d.toJSON();
			if (isRecord(js)) parsedDocs.push(js);
		}
	} catch (err) {
		return {
			ok: false,
			error: `Gagal parsing YAML: ${err instanceof Error ? err.message : String(err)}`
		};
	}
	if (parsedDocs.length === 0) return {
		ok: false,
		error: "Tidak ditemukan objek YAML yang valid."
	};
	const hasK8s = parsedDocs.some((d) => typeof d.apiVersion === "string" && typeof d.kind === "string");
	const composeDoc = parsedDocs.find((d) => isRecord(d.services));
	let detected = null;
	if (requested === "k8s") detected = hasK8s ? "k8s" : null;
	else if (requested === "compose") detected = composeDoc ? "compose" : null;
	else if (hasK8s) detected = "k8s";
	else if (composeDoc) detected = "compose";
	if (!detected) return {
		ok: false,
		error: "Format tidak dikenali sebagai Docker Compose (services), Kubernetes manifest (apiVersion + kind), atau Terraform HCL (resource/module)."
	};
	if (detected === "k8s") return importKubernetesYaml(parsedDocs, options, warnings);
	return importDockerCompose(composeDoc, options, warnings);
}
// src/utils/pngMetadata.ts
const PNG_SIGNATURE = new Uint8Array([
	137,
	80,
	78,
	71,
	13,
	10,
	26,
	10
]);
(() => {
	const table = /* @__PURE__ */ new Uint32Array(256);
	for (let n = 0; n < 256; n++) {
		let c = n;
		for (let k = 0; k < 8; k++) c = (c & 1) !== 0 ? 0xedb88320 ^ c >>> 1 : c >>> 1;
		table[n] = c >>> 0;
	}
	return table;
})();
function readUint32BE(buf, offset) {
	return (buf[offset] << 24 | buf[offset + 1] << 16 | buf[offset + 2] << 8 | buf[offset + 3]) >>> 0;
}
function isValidPng(bytes) {
	if (bytes.length < PNG_SIGNATURE.length) return false;
	for (let i = 0; i < PNG_SIGNATURE.length; i++) if (bytes[i] !== PNG_SIGNATURE[i]) return false;
	return true;
}
function readAscii(bytes, start, end) {
	let out = "";
	for (let i = start; i < end; i++) out += String.fromCharCode(bytes[i]);
	return out;
}
function extractKeywordFromTextChunk(data) {
	let nullIdx = -1;
	for (let i = 0; i < data.length; i++) if (data[i] === 0) {
		nullIdx = i;
		break;
	}
	if (nullIdx <= 0) return null;
	return {
		keyword: readAscii(data, 0, nullIdx),
		nullIndex: nullIdx
	};
}
/**
* Extracts a previously embedded JSON payload from a PNG `iTXt` or `tEXt` chunk.
*/
function extractJsonFromPng(pngBytes, keyword = "infrasketch") {
	if (!isValidPng(pngBytes)) return null;
	const decoder = new TextDecoder("utf-8");
	let offset = PNG_SIGNATURE.length;
	while (offset + 12 <= pngBytes.length) {
		const length = readUint32BE(pngBytes, offset);
		const totalLen = 12 + length;
		if (offset + totalLen > pngBytes.length) break;
		const type = readAscii(pngBytes, offset + 4, offset + 8);
		const data = pngBytes.subarray(offset + 8, offset + 8 + length);
		if (type === "iTXt") {
			const kw = extractKeywordFromTextChunk(data);
			if (kw && kw.keyword === keyword) {
				let idx = kw.nullIndex + 1;
				if (idx + 2 > data.length) return null;
				const compressionFlag = data[idx++];
				idx++;
				if (compressionFlag !== 0) return null;
				while (idx < data.length && data[idx] !== 0) idx++;
				idx++;
				while (idx < data.length && data[idx] !== 0) idx++;
				idx++;
				if (idx <= data.length) return decoder.decode(data.subarray(idx));
			}
		} else if (type === "tEXt") {
			const kw = extractKeywordFromTextChunk(data);
			if (kw && kw.keyword === keyword) return decoder.decode(data.subarray(kw.nullIndex + 1));
		}
		offset += totalLen;
		if (type === "IEND") break;
	}
	return null;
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
		"--theme",
		"--padding",
		"--provider",
		"--id",
		"--direction",
		"--mode",
		"--format",
		"--title"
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
function readInputBuffer(inputPath) {
	if (inputPath === "-") return readFileSync(0);
	return readFileSync(resolve(inputPath));
}
function readInputText(inputPath) {
	return readInputBuffer(inputPath).toString("utf8");
}
function readDiagramInputText(inputPath) {
	const buf = readInputBuffer(inputPath);
	const bytes = new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
	if (isValidPng(bytes)) {
		const extracted = extractJsonFromPng(bytes);
		if (!extracted) fail(`PNG "${inputPath}" does not contain embedded InfraSketch metadata.`);
		return {
			text: extracted,
			isImage: true
		};
	}
	const raw = buf.toString("utf8");
	if (raw.trimStart().startsWith("<svg") || raw.includes("id=\"infrasketch-document\"")) {
		const extracted = extractDiagramJsonFromSvg(raw);
		if (!extracted) fail(`SVG "${inputPath}" does not contain embedded InfraSketch metadata.`);
		return {
			text: extracted,
			isImage: true
		};
	}
	return {
		text: raw,
		isImage: false
	};
}
function parseDirectionFlag(flags) {
	const raw = (getStringFlag(flags, "--direction") ?? "LR").toUpperCase();
	if (raw !== "LR" && raw !== "TB") fail(`Invalid --direction "${raw}". Expected "LR" or "TB".`);
	return raw;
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
	for (const g of CATALOG_GROUPS) {
		const borderTag = GROUP_STYLE_MAP[g.kind]?.dashed ? "dashed" : "solid";
		const providerTag = g.provider ? ` [${g.provider}]` : "";
		const iconTag = g.iconKey ? ` | icon=${g.iconKey}` : "";
		console.log(`  - ${g.kind}${providerTag} | label="${g.label}" | size=${g.defaultWidth}x${g.defaultHeight} | border=${borderTag}${iconTag} | theme=${g.colorTheme} | meta="${g.defaultMeta}"`);
	}
	console.log(`\nComponents (${components.length}):`);
	for (const c of components) {
		const stackTag = c.defaultStackCount && c.defaultStackCount > 1 ? ` | stack=${c.defaultStackCount}` : "";
		console.log(`  - ${c.id} [${c.provider}] | label="${c.label}" (${c.defaultSublabel}) | icon=${c.iconKey} | theme=${c.colorTheme}${stackTag}`);
	}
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
	if (!inputPath) fail("Usage: infrasketch validate <input.json|input.svg|input.png|-> [--strict] [--fix] [-o <output.json>]");
	const strict = hasFlag(flags, "--strict");
	const fix = hasFlag(flags, "--fix");
	const outPath = getStringFlag(flags, "-o", "--out", "--output");
	let loaded;
	try {
		loaded = readDiagramInputText(inputPath);
	} catch (err) {
		fail(`Cannot read "${inputPath}": ${err instanceof Error ? err.message : String(err)}`);
	}
	if (fix && !outPath && inputPath !== "-" && loaded.isImage) fail("Pass -o <output.json> when using --fix on .svg or .png inputs so the image file is not overwritten with JSON.");
	const result = validateDiagramJson(loaded.text, { autoFixContainment: fix });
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
	if (!inputPath) fail("Usage: infrasketch render <input.json|input.svg|input.png|-> [-o <output.svg|->] [--bg white|transparent] [--theme light|dark] [--padding <px>] [--strict] [--no-fonts] [--no-metadata] [--fix]");
	const bgArg = (getStringFlag(flags, "--bg") ?? "white").toLowerCase();
	if (bgArg !== "white" && bgArg !== "transparent") fail(`Invalid --bg "${bgArg}". Expected "white" or "transparent".`);
	const themeArg = (getStringFlag(flags, "--theme") ?? "light").toLowerCase();
	if (themeArg !== "light" && themeArg !== "dark") fail(`Invalid --theme "${themeArg}". Expected "light" or "dark".`);
	const padArg = getStringFlag(flags, "--padding");
	const padding = padArg !== void 0 ? Number(padArg) : 32;
	if (!Number.isFinite(padding) || padding < 0) fail(`Invalid --padding "${String(padArg)}". Expected a non-negative number.`);
	let raw;
	try {
		raw = readDiagramInputText(inputPath).text;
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
	const noFonts = hasFlag(flags, "--no-fonts");
	const embedDocument = !hasFlag(flags, "--no-metadata");
	const fontInfo = noFonts ? {
		css: "",
		embedded: false
	} : loadEmbeddedFontCss();
	const built = buildDiagramSvgString(result.normalizedDoc, {
		background: bgArg,
		theme: themeArg,
		padding,
		selectionOnly: false,
		embedDocument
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
		theme: themeArg,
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
			...g.stackCount && g.stackCount > 1 ? { stackCount: g.stackCount } : {},
			...g.layout && g.layout !== "free" ? { layout: g.layout } : {},
			...g.collapsed ? { collapsed: true } : {},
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
			...n.stackCount && n.stackCount > 1 ? { stackCount: n.stackCount } : {},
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
			arrowHead: e.arrowHead,
			animated: Boolean(e.animated)
		}))
	};
}
function handleInspect(positional, flags) {
	const inputPath = positional[0];
	if (!inputPath) fail("Usage: infrasketch inspect <input.json|input.svg|input.png|-> [--json]");
	let raw;
	try {
		raw = readDiagramInputText(inputPath).text;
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
	for (const g of info.groups) {
		const stackTag = g.stackCount ? ` x${g.stackCount}` : "";
		const layoutTag = g.layout ? ` ${g.layout}` : "";
		const collapsedTag = g.collapsed ? " collapsed" : "";
		console.log(`  - ${g.id} [${g.kind}${stackTag}${layoutTag}${collapsedTag}] "${g.label}" (${g.box.x},${g.box.y} ${g.box.width}x${g.box.height})${g.parentId ? ` in ${g.parentId}` : ""}`);
	}
	console.log(`Nodes (${info.nodes.length}):`);
	for (const n of info.nodes) {
		const stackTag = n.stackCount ? ` x${n.stackCount}` : "";
		console.log(`  - ${n.id} [${n.type}${stackTag}] "${n.label}" (${n.box.x},${n.box.y} ${n.box.width}x${n.box.height})${n.parentId ? ` in ${n.parentId}` : ""}`);
	}
	console.log(`Texts (${info.texts.length}):`);
	for (const t of info.texts) console.log(`  - ${t.id} [${t.variant}] ${JSON.stringify(t.text)} (${t.box.x},${t.box.y})`);
	console.log(`Edges (${info.edges.length}):`);
	for (const e of info.edges) {
		const animTag = e.animated ? ", animated" : "";
		console.log(`  - ${e.id}: ${e.from} -> ${e.to} [${e.routing}, ${e.lineStyle}, ${e.arrowHead}${animTag}] "${e.label}"`);
	}
}
function handleLayout(positional, flags) {
	const inputPath = positional[0];
	if (!inputPath) fail("Usage: infrasketch layout <input.json|input.svg|input.png|-> [-o <output.json|->] [--mode full|stacks] [--direction LR|TB] [--preserve-anchors]");
	const mode = (getStringFlag(flags, "--mode") ?? "full").toLowerCase();
	if (mode !== "full" && mode !== "stacks") fail(`Invalid --mode "${mode}". Expected "full" or "stacks".`);
	const direction = parseDirectionFlag(flags);
	const updateAnchors = !hasFlag(flags, "--preserve-anchors");
	const outPath = getStringFlag(flags, "-o", "--out", "--output");
	let raw;
	try {
		raw = readDiagramInputText(inputPath).text;
	} catch (err) {
		fail(`Cannot read "${inputPath}": ${err instanceof Error ? err.message : String(err)}`);
	}
	let outDoc;
	if (mode === "stacks") {
		const checked = validateDiagramJson(raw);
		if (!checked.ok || !checked.normalizedDoc) {
			printJson({
				ok: false,
				error: "Validation failed before stack layout.",
				errors: checked.errors
			}, process.stderr);
			process.exit(1);
		}
		outDoc = applyGroupStackLayouts(checked.normalizedDoc);
	} else {
		let parsedJson;
		try {
			parsedJson = JSON.parse(raw);
		} catch {
			fail("Input is not valid JSON.");
		}
		const laidOut = hydrateAndLayoutSemanticSpec(parsedJson, {
			direction,
			updateAnchors
		});
		if (!laidOut.ok) fail(laidOut.error);
		outDoc = laidOut.doc;
	}
	const jsonOut = `${JSON.stringify(outDoc, null, 2)}\n`;
	const val = validateDiagramJson(jsonOut);
	if (outPath && outPath !== "-") {
		printJson({
			ok: true,
			output: writeOutputFile(outPath, jsonOut),
			mode,
			...mode === "full" ? { direction } : {},
			summary: val.summary,
			warnings: val.warnings
		});
		return;
	}
	process.stdout.write(jsonOut);
}
function handleImport(positional, flags) {
	const inputPath = positional[0];
	if (!inputPath) fail("Usage: infrasketch import <compose.yml|k8s.yaml|main.tf|-> [--format auto|compose|k8s|terraform] [--direction LR|TB] [--title \"...\"] [-o <output.json|->]");
	const formatArg = (getStringFlag(flags, "--format") ?? "auto").toLowerCase();
	if (formatArg !== "auto" && formatArg !== "compose" && formatArg !== "k8s" && formatArg !== "terraform") fail(`Invalid --format "${formatArg}". Expected "auto", "compose", "k8s", or "terraform".`);
	const direction = parseDirectionFlag(flags);
	const title = getStringFlag(flags, "--title");
	const outPath = getStringFlag(flags, "-o", "--out", "--output");
	let rawYaml;
	try {
		rawYaml = readInputText(inputPath);
	} catch (err) {
		fail(`Cannot read "${inputPath}": ${err instanceof Error ? err.message : String(err)}`);
	}
	const imported = importIacYaml(rawYaml, {
		format: formatArg,
		direction,
		title
	});
	if (!imported.ok) fail(imported.error);
	const jsonOut = `${JSON.stringify(imported.doc, null, 2)}\n`;
	const val = validateDiagramJson(jsonOut);
	if (outPath && outPath !== "-") {
		const written = writeOutputFile(outPath, jsonOut);
		printJson({
			ok: true,
			detectedFormat: imported.detectedFormat,
			output: written,
			direction,
			summary: val.summary,
			warnings: [...imported.warnings, ...val.warnings.map((w) => w.message)]
		});
		return;
	}
	process.stdout.write(jsonOut);
}
function printHelp() {
	console.log(`InfraSketch CLI — Validate, auto-layout, import YAML, inspect, and render .infrasketch.json diagrams.

Usage:
  infrasketch <command> [options]

Commands:
  catalog [--provider all|generic|aws|gcp|azure|k8s|cloudflare] [--json]
      List available container kinds, ${CATALOG_COMPONENTS.length} component IDs, themes, icons, and default sizes.

  templates [--id <template-id>] [-o <output.infrasketch.json>] [--json]
      List built-in starter templates or export one as a JSON document.

  layout <input.json|input.svg|input.png|-> [-o <output.json|->] [--mode full|stacks] [--direction LR|TB] [--preserve-anchors]
      Run full container-aware DAG auto-layout, or --mode stacks to re-pack only vstack/hstack/grid containers.

  import <compose.yml|k8s.yaml|main.tf|-> [--format auto|compose|k8s|terraform] [--direction LR|TB] [--title "..."] [-o <output.json|->]
      Convert Docker Compose, multi-document Kubernetes YAML, or Terraform HCL (.tf) into a laid-out .infrasketch.json.

  validate <input.json|input.svg|input.png|-> [--strict] [--fix] [-o <output.json>]
      Validate schema, catalog references, containment, header pill clearance, and node/group overlaps.

  render <input.json|input.svg|input.png|-> [-o <output.svg|->] [--bg white|transparent] [--theme light|dark] [--padding 32] [--strict] [--no-fonts] [--no-metadata] [--fix]
      Validate and render an InfraSketch diagram into a standalone RoughJS SVG file.

  inspect <input.json|input.svg|input.png|-> [--json]
      Summarize diagram hierarchy, bounds, nodes, containers, stack counts, layouts, and edges.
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
		case "layout":
			handleLayout(positional, flags);
			break;
		case "import":
			handleImport(positional, flags);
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
