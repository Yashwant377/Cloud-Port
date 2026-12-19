import type { Content } from "../lib/types";
import avatarUrl from "../assets/avatar.jpg";
import whoamiUrl from "../assets/whoami.jpg";
import aboutUrl from "../assets/about.jpg";

/**
 * ─────────────────────────────────────────────────────────────────────────
 *  CENTRAL CONTENT FILE
 *  Every editable thing on the site is seeded here. The Admin Dashboard
 *  (Admin → Profile / Hero / Skills / …) edits a persisted copy of this
 *  structure — edit the defaults here to change the factory reset state.
 * ─────────────────────────────────────────────────────────────────────────
 */

export const AVATAR_ASSET = avatarUrl;
export const WHOAMI_ASSET = whoamiUrl;
export const ABOUT_ASSET = aboutUrl;

export const EVENT_CATEGORIES = [
  "Technology Conference",
  "College Event",
  "Technical Workshop",
  "Hackathon",
  "Seminar",
  "Cloud Computing Event",
  "AWS Event",
  "Oracle Event",
  "Networking Event",
  "Cybersecurity Event",
  "Meetup",
  "Certification & Award Ceremony",
  "Team Activity",
  "Other Professional Experience",
];

export const PROJECT_CATEGORIES = [
  "Cloud Computing",
  "DevOps",
  "Networking",
  "Cybersecurity",
  "Web Development",
  "Automation",
];

export const SECTION_LABELS: Record<string, string> = {
  about: "About",
  skills: "Skills",
  certifications: "Certifications",
  projects: "Projects",
  experience: "Experience",
  events: "Events & Memories",
  github: "GitHub",
  services: "What I Work With",
  resume: "Resume",
  contact: "Contact",
};

export function defaultContent(): Content {
  return {
    version: 3,
    updatedAt: new Date().toISOString(),
    profile: {
      name: "Yashwant Kumar Mahto",
      headline: "Cloud Computing · DevOps · Networking · Cybersecurity",
      summary:
        "Technology professional focused on cloud infrastructure, automation and security — AWS Certified Cloud Practitioner, 3× OCI certified, B.Tech CSE (Cyber Security).",
      location: "Bhopal, Madhya Pradesh, India",
      email: "hello@yashwantkumar.dev",
      photo: "asset:avatar",
      whoamiPhoto: "asset:whoami",
      aboutPhoto: "asset:about",
      socials: {
        github: "https://github.com/Yashwant377",
        linkedin: "",
        email: "hello@yashwantkumar.dev",
        credly:
          "https://www.credly.com/badges/48a80896-8b09-487e-9c58-4b370f05165d/public_url",
        medium: "",
        quora: "",
        reddit: "",
        twitter: "",
        instagram: "",
        youtube: "",
        telegram: "",
      },
      resumeUpdated: "",
      resumeVisible: true,
      blurResumePreview: true,
    },
    resumes: [],
    hero: {
      badge: "AWS Certified · 3× OCI Certified · B.Tech CSE (Cyber Security)",
      heading: "Building, Automating &",
      headingAccent: "Securing the Cloud.",
      roles: [
        "Cloud Computing",
        "DevOps & Automation",
        "Networking",
        "Cybersecurity",
        "Infrastructure Engineering",
      ],
      description:
        "I'm Yashwant Kumar Mahto, a technology enthusiast passionate about Cloud Computing, DevOps, Networking, and Cybersecurity. I enjoy building scalable infrastructure, automating workflows, and exploring modern technologies.",
      showTerminal: true,
    },
    about: {
      paragraphs: [
        "I'm a B.Tech Computer Science & Engineering (Cyber Security) student at IES College of Technology, Bhopal. My interest in technology started with curiosity about how the internet actually works — packets, protocols, servers — and grew into a focused direction around cloud infrastructure and the security that holds it together.",
        "Over time I moved from learning concepts to working with real tooling: provisioning infrastructure on AWS and Oracle Cloud, automating tasks with Bash and Python, containerizing applications with Docker, and building CI/CD workflows with Jenkins and GitHub Actions. Networking fundamentals — routing, switching, TCP/IP — remain the base layer of everything I build.",
        "Certifications gave my learning structure: the AWS Certified Cloud Practitioner credential and three Oracle Cloud Infrastructure certifications (Foundations, Architect Associate, Developer Associate). I treat every certification as a starting point, not a finish line — the real work is applying it in labs, projects and automation.",
      ],
      philosophy:
        "Learn the fundamentals deeply, verify everything with hands-on labs, document what you build, and share what you learn. Theory without practice fades; practice without fundamentals breaks.",
      goals: [
        "Grow into a Cloud / DevOps Engineer role working on production infrastructure",
        "Deepen hands-on expertise in Kubernetes, Terraform and platform automation",
        "Pursue professional-level cloud and security certifications",
        "Contribute to open-source infrastructure tooling",
      ],
      journey: [
        {
          id: "j1",
          year: "Start",
          title: "Began B.Tech — CSE (Cyber Security)",
          detail: "IES College of Technology, Bhopal. Core CS plus a security-focused curriculum.",
        },
        {
          id: "j2",
          year: "Networking",
          title: "Cisco Networking Academy coursework",
          detail: "Structured grounding in routing, switching, TCP/IP and network security basics.",
        },
        {
          id: "j3",
          year: "Cloud",
          title: "AWS Certified Cloud Practitioner",
          detail: "First industry certification — cloud concepts, AWS core services, pricing and shared responsibility.",
        },
        {
          id: "j4",
          year: "Cloud",
          title: "3× Oracle Cloud Infrastructure certifications",
          detail: "Foundations Associate → Architect Associate → Developer Associate.",
        },
        {
          id: "j5",
          year: "Practice",
          title: "Cloud Computing internship & DevOps tooling",
          detail: "Hands-on internship experience plus self-directed work with Linux, Docker, Jenkins, Terraform and GitHub Actions.",
        },
      ],
    },
    skillCategories: [
      {
        id: "cat_cloud",
        name: "Cloud Platforms",
        icon: "Cloud",
        blurb: "Architecting and operating workloads across the major clouds.",
        skills: [
          { id: "s_aws", name: "Amazon Web Services", slug: "amazonaws", color: "FF9900", note: "Certified Practitioner" },
          { id: "s_azure", name: "Microsoft Azure", slug: "microsoftazure", color: "0078D4" },
          { id: "s_gcp", name: "Google Cloud Platform", slug: "googlecloud", color: "4285F4" },
          { id: "s_oci", name: "Oracle Cloud Infrastructure", slug: "oracle", color: "F80000", note: "3× Certified" },
        ],
      },
      {
        id: "cat_devops",
        name: "DevOps & Automation",
        icon: "Infinity",
        blurb: "Pipelines, containers and infrastructure as code.",
        skills: [
          { id: "s_docker", name: "Docker", slug: "docker", color: "2496ED" },
          { id: "s_k8s", name: "Kubernetes", slug: "kubernetes", color: "326CE5" },
          { id: "s_jenkins", name: "Jenkins", slug: "jenkins", color: "D24939" },
          { id: "s_gha", name: "GitHub Actions", slug: "githubactions", color: "2088FF" },
          { id: "s_tf", name: "Terraform", slug: "terraform", color: "844FBA" },
          { id: "s_ansible", name: "Ansible", slug: "ansible", color: "EE0000" },
          { id: "s_maven", name: "Maven", slug: "apachemaven", color: "C71A36" },
          { id: "s_sonar", name: "SonarQube", slug: "sonarqube", color: "4E9BCD" },
        ],
      },
      {
        id: "cat_net",
        name: "Networking",
        icon: "Network",
        blurb: "CCNA-level fundamentals and network security.",
        skills: [
          { id: "s_ccna", name: "CCNA Concepts", slug: "cisco", color: "1BA0D7" },
          { id: "s_vlan", name: "VLAN" },
          { id: "s_rs", name: "Routing & Switching" },
          { id: "s_ospf", name: "OSPF" },
          { id: "s_nat", name: "NAT" },
          { id: "s_dhcp", name: "DHCP" },
          { id: "s_dns", name: "DNS" },
          { id: "s_tcpip", name: "TCP/IP" },
          { id: "s_netsec", name: "Network Security" },
        ],
      },
      {
        id: "cat_os",
        name: "Operating Systems",
        icon: "MonitorCog",
        blurb: "Daily-driving Linux for servers, labs and security work.",
        skills: [
          { id: "s_linux", name: "Linux", slug: "linux", color: "FCC624" },
          { id: "s_rhel", name: "Red Hat", slug: "redhat", color: "EE0000" },
          { id: "s_win", name: "Windows", slug: "windows", color: "0078D6" },
          { id: "s_kali", name: "Kali Linux", slug: "kalilinux", color: "557C94" },
        ],
      },
      {
        id: "cat_prog",
        name: "Programming & Scripting",
        icon: "Braces",
        blurb: "Automation-first: scripting glue and web foundations.",
        skills: [
          { id: "s_py", name: "Python", slug: "python", color: "3776AB" },
          { id: "s_cpp", name: "C++", slug: "cplusplus", color: "00599C" },
          { id: "s_js", name: "JavaScript", slug: "javascript", color: "F7DF1E" },
          { id: "s_bash", name: "Bash", slug: "gnubash", color: "4EAA25" },
          { id: "s_yaml", name: "YAML", slug: "yaml", color: "CB171E" },
          { id: "s_html", name: "HTML", slug: "html5", color: "E34F26" },
          { id: "s_css", name: "CSS", slug: "css3", color: "1572B6" },
        ],
      },
      {
        id: "cat_dev",
        name: "Development",
        icon: "CodeXml",
        blurb: "Full-stack familiarity for building and shipping applications.",
        skills: [
          { id: "s_react", name: "React", slug: "react", color: "61DAFB" },
          { id: "s_next", name: "Next.js", slug: "nextdotjs", color: "FFFFFF" },
          { id: "s_node", name: "Node.js", slug: "nodedotjs", color: "5FA04E" },
          { id: "s_express", name: "Express.js", slug: "express", color: "FFFFFF" },
          { id: "s_mongo", name: "MongoDB", slug: "mongodb", color: "47A248" },
          { id: "s_pg", name: "PostgreSQL", slug: "postgresql", color: "4169E1" },
          { id: "s_rest", name: "REST APIs" },
        ],
      },
    ],
    certifications: [
      {
        id: "c_aws",
        name: "AWS Certified Cloud Practitioner",
        issuer: "Amazon Web Services",
        link: "https://www.credly.com/badges/48a80896-8b09-487e-9c58-4b370f05165d/public_url",
        credentialId: "Verify on Credly",
        tech: ["AWS", "Cloud Foundations", "Shared Responsibility"],
        status: "completed",
        accent: "#FF9900",
        note: "Cloud concepts, AWS core services, security, architecture, pricing and support.",
      },
      {
        id: "c_oci_f",
        name: "OCI Foundations Associate",
        issuer: "Oracle University",
        link: "https://catalog-education.oracle.com/",
        credentialId: "Verify on Oracle",
        tech: ["OCI", "Cloud Concepts"],
        status: "completed",
        accent: "#F80000",
        note: "Core OCI services, architecture, pricing and shared security model.",
      },
      {
        id: "c_oci_a",
        name: "OCI Architect Associate",
        issuer: "Oracle University",
        link: "https://catalog-education.oracle.com/",
        credentialId: "Verify on Oracle",
        tech: ["OCI", "Networking", "Compute", "Storage"],
        status: "completed",
        accent: "#F80000",
        note: "Designing solutions on OCI — VCNs, compute, storage, databases and IAM.",
      },
      {
        id: "c_oci_d",
        name: "OCI Developer Associate",
        issuer: "Oracle University",
        link: "https://catalog-education.oracle.com/",
        credentialId: "Verify on Oracle",
        tech: ["OCI", "Containers", "Serverless", "APIs"],
        status: "completed",
        accent: "#F80000",
        note: "Cloud-native development on OCI — containers, functions, events and notifications.",
      },
      {
        id: "c_cisco",
        name: "Cisco Networking Academy — Course Achievements",
        issuer: "Cisco Networking Academy",
        link: "https://www.netacad.com/",
        credentialId: "NetAcad record",
        tech: ["Routing", "Switching", "TCP/IP", "Network Security"],
        status: "completed",
        accent: "#1BA0D7",
        note: "Networking coursework covering enterprise routing, switching and security fundamentals.",
      },
    ],
    projects: [
      {
        id: "p_realestate",
        title: "Real Estate Channel Partner Platform",
        category: "Web Development",
        status: "in-progress",
        description:
          "A platform concept connecting real-estate developers with channel partners — property listings, lead tracking and partner dashboards built on a MERN stack.",
        stack: ["React", "Node.js", "Express.js", "MongoDB", "REST APIs"],
        features: [
          "Property listing management with media galleries",
          "Channel partner onboarding and dashboards",
          "Lead capture and follow-up tracking",
          "Role-based access for admins and partners",
        ],
        architecture:
          "React SPA → Express REST API → MongoDB. JWT-based auth, structured service layer, and a clean separation between the public listings experience and partner tooling.",
        learnings:
          "Designing REST contracts, modeling real-world business relationships in MongoDB, and handling auth/authorization across multiple user roles.",
        featured: true,
        visible: true,
        icon: "Building2",
        hue: 205,
      },
      {
        id: "p_terraform",
        title: "Cloud Infrastructure Automation with Terraform",
        category: "Cloud Computing",
        status: "concept",
        description:
          "Planned infrastructure-as-code project: provision a complete cloud environment (networking, compute, storage, IAM) with reusable Terraform modules and remote state.",
        stack: ["Terraform", "AWS", "OCI", "YAML", "Bash"],
        features: [
          "Reusable modules for VCN/VPC, subnets, gateways and compute",
          "Workspaces for dev / staging / prod environments",
          "Remote state with locking",
          "Automated destroy & rebuild for lab safety",
        ],
        architecture:
          "Root module per environment consuming shared child modules; variables and tfvars per environment; outputs feed downstream automation.",
        learnings:
          "State management, module design, provider configuration and the discipline of never clicking through a console manually.",
        featured: true,
        visible: true,
        icon: "Boxes",
        hue: 265,
      },
      {
        id: "p_cicd",
        title: "CI/CD Pipeline using Jenkins and Docker",
        category: "DevOps",
        status: "concept",
        description:
          "Planned end-to-end pipeline: source commit triggers build, test, quality gate, container image build and deployment — the classic DevOps loop, done properly.",
        stack: ["Jenkins", "Docker", "GitHub Actions", "SonarQube", "Maven", "Bash"],
        features: [
          "Declarative Jenkinsfile with stages: build → test → scan → package → deploy",
          "SonarQube quality gate that fails bad builds",
          "Docker image build, tag and registry push",
          "GitHub Actions mirror pipeline for redundancy",
        ],
        architecture:
          "Jenkins controller + agent; Maven build; SonarQube scanner; Docker registry; deploy stage targets a lab VM/container host over SSH.",
        learnings:
          "Pipeline-as-code, artifact versioning, quality gating and how CI/CD pieces compose into a trustworthy release path.",
        featured: true,
        visible: true,
        icon: "Workflow",
        hue: 190,
      },
      {
        id: "p_awstier",
        title: "AWS Multi-Tier Application Architecture",
        category: "Cloud Computing",
        status: "concept",
        description:
          "Planned reference architecture: a highly available multi-tier web app on AWS with public/private subnets, load balancing and a managed database.",
        stack: ["AWS", "VPC", "EC2", "RDS", "Route 53", "ELB"],
        features: [
          "Custom VPC with public & private subnets across two AZs",
          "Application Load Balancer with auto-scaling web tier",
          "RDS database in private subnets with multi-AZ",
          "Security groups and NACLs enforcing least-privilege traffic",
        ],
        architecture:
          "Route 53 → ALB (public subnets) → EC2 web tier in ASG (private subnets) → RDS (private). NAT gateway for outbound, bastion for admin access.",
        learnings:
          "VPC network design, shared responsibility in practice, and why tier isolation matters for security and blast-radius control.",
        featured: false,
        visible: true,
        icon: "Layers",
        hue: 30,
      },
      {
        id: "p_linux",
        title: "Linux System Administration Automation",
        category: "Automation",
        status: "concept",
        description:
          "Planned toolkit of Bash/Python automation for everyday sysadmin work: user provisioning, hardening, backups, log rotation and health reports.",
        stack: ["Bash", "Python", "Ansible", "Linux", "Cron"],
        features: [
          "Idempotent user & permission provisioning scripts",
          "Security hardening checklist automation (SSH, firewall, updates)",
          "Scheduled backups with retention policy",
          "One-command server health report (disk, memory, services)",
        ],
        architecture:
          "Shell scripts for single-node tasks; Ansible playbooks for multi-node consistency; cron/systemd timers for scheduling.",
        learnings:
          "Idempotency, safe scripting habits, and how much 'manual admin work' disappears with a few well-written scripts.",
        featured: false,
        visible: true,
        icon: "TerminalSquare",
        hue: 145,
      },
      {
        id: "p_netmon",
        title: "Network Monitoring & Security Lab",
        category: "Cybersecurity",
        status: "concept",
        description:
          "Planned home-lab project: a monitored network segment with traffic analysis, alerting and defensive tooling — built to make CCNA and security theory tangible.",
        stack: ["Kali Linux", "Python", "Linux", "Wireshark concepts", "Syslog"],
        features: [
          "Virtual lab topology with routed segments",
          "Traffic capture and protocol analysis exercises",
          "Host-based monitoring with alerting thresholds",
          "Documented attack/defend scenarios (safe, isolated lab)",
        ],
        architecture:
          "Hypervisor-hosted VMs; monitoring VM running collectors; isolated lab network with no exposure to production traffic.",
        learnings:
          "Reading real packet flows, correlating logs, and the defender's view of the same protocols studied for CCNA.",
        featured: false,
        visible: true,
        icon: "Radar",
        hue: 340,
      },
    ],
    experiences: [
      {
        id: "e_edu",
        type: "education",
        title: "B.Tech — Computer Science & Engineering (Cyber Security)",
        org: "IES College of Technology, Bhopal",
        description:
          "Core computer science with a specialization track in cyber security — operating systems, networks, DBMS, cryptography and security fundamentals.",
        tags: ["Cyber Security", "Networks", "OS", "DBMS"],
      },
      {
        id: "e_intern",
        type: "internship",
        title: "Cloud Computing — Internship",
        org: "Details shared on request",
        description:
          "Hands-on internship covering cloud fundamentals, service provisioning and day-to-day operations on cloud infrastructure.",
        tags: ["Cloud", "Operations", "Linux"],
      },
      {
        id: "e_cisco",
        type: "training",
        title: "Networking Coursework — Cisco Networking Academy",
        org: "Cisco Networking Academy",
        description:
          "Structured networking training: enterprise networking fundamentals, routing and switching, TCP/IP and network security basics.",
        tags: ["CCNA concepts", "Routing", "Switching"],
      },
      {
        id: "e_devops",
        type: "training",
        title: "DevOps Tooling — Self-directed Training",
        org: "Personal learning track",
        description:
          "Practical, lab-based learning across Docker, Jenkins, GitHub Actions, Terraform, Ansible, Maven and SonarQube — building small pipelines and infrastructure repeatedly until they were boring.",
        tags: ["Docker", "Jenkins", "Terraform", "GitHub Actions"],
      },
      {
        id: "e_aws",
        type: "certification",
        title: "AWS Certified Cloud Practitioner",
        org: "Amazon Web Services",
        description: "Industry entry certification validating cloud fluency across AWS core services, security and pricing.",
        tags: ["AWS", "Certification"],
      },
      {
        id: "e_oci",
        type: "certification",
        title: "3× Oracle Cloud Infrastructure Certifications",
        org: "Oracle University",
        description: "Foundations Associate → Architect Associate → Developer Associate. A deliberate progression from concepts to architecture to development.",
        tags: ["OCI", "Architecture", "Development"],
      },
    ],
    events: [],
    services: [
      {
        id: "sv1",
        title: "Cloud Infrastructure",
        description: "Designing and setting up cloud environments on AWS and OCI — compute, networking, storage and IAM, aligned with well-architected principles.",
        icon: "Cloud",
      },
      {
        id: "sv2",
        title: "Cloud Deployment",
        description: "Deploying applications to the cloud with repeatable processes — from manual checklists today to scripted, automated rollouts.",
        icon: "Rocket",
      },
      {
        id: "sv3",
        title: "Linux Administration",
        description: "Server setup, user and permission management, service configuration, monitoring and routine maintenance on Linux systems.",
        icon: "Terminal",
      },
      {
        id: "sv4",
        title: "CI/CD Automation",
        description: "Building build-test-deploy pipelines with Jenkins and GitHub Actions, including quality gates and container packaging.",
        icon: "GitBranch",
      },
      {
        id: "sv5",
        title: "Docker Containerization",
        description: "Writing Dockerfiles, composing multi-container apps and moving 'works on my machine' into reproducible images.",
        icon: "Container",
      },
      {
        id: "sv6",
        title: "Infrastructure as Code",
        description: "Defining infrastructure in Terraform and Ansible so environments are versioned, reviewable and repeatable.",
        icon: "FileCode",
      },
      {
        id: "sv7",
        title: "Networking",
        description: "LAN design concepts, VLANs, routing and switching fundamentals, DHCP/DNS/NAT configuration and troubleshooting.",
        icon: "Network",
      },
      {
        id: "sv8",
        title: "Security Practices",
        description: "Practical baseline security: hardening, least-privilege access, patch discipline and the shared-responsibility mindset.",
        icon: "ShieldCheck",
      },
      {
        id: "sv9",
        title: "Website Development",
        description: "Building responsive websites and web apps with React, Node.js and modern JavaScript — from landing pages to dashboards.",
        icon: "Globe",
      },
    ],
    messages: [],
    media: [],
    settings: {
      defaultTheme: "dark",
      accent: "#22d3ee",
      accent2: "#8b5cf6",
      animations: true,
      sectionOrder: [
        "about",
        "skills",
        "certifications",
        "projects",
        "experience",
        "events",
        "github",
        "services",
        "resume",
        "contact",
      ],
      sections: {
        about: { title: "About Me", subtitle: "The journey, the focus and the philosophy behind it.", enabled: true },
        skills: { title: "Technical Skills", subtitle: "The tools and technologies I work with, grouped by domain.", enabled: true },
        certifications: { title: "Certifications", subtitle: "Verified credentials — completed and in progress.", enabled: true },
        projects: { title: "Project Showcase", subtitle: "Hands-on builds and planned engineering work.", enabled: true },
        experience: { title: "Experience & Learning Journey", subtitle: "Education, training, internships and milestones.", enabled: true },
        events: { title: "Events, Experiences & Memories", subtitle: "Photographs from conferences, workshops and community events.", enabled: true },
        github: { title: "GitHub Activity", subtitle: "Live from my public repositories.", enabled: true },
        services: { title: "What I Work With", subtitle: "Areas where I can contribute from day one.", enabled: true },
        resume: { title: "Resume", subtitle: "The one-page summary, always current.", enabled: true },
        contact: { title: "Get In Touch", subtitle: "Open to opportunities, collaborations and conversations.", enabled: true },
      },
      footerText:
        "Cloud Computing · DevOps · Networking · Cybersecurity — building things that scale, and learning everything in between.",
    },
    seo: {
      title: "Yashwant Kumar Mahto · Cloud · DevOps · Cybersecurity",
      description:
        "Portfolio of Yashwant Kumar Mahto — AWS Certified Cloud Practitioner, 3× OCI certified. Cloud Computing, DevOps, Networking and Cybersecurity. Bhopal, India.",
      keywords:
        "Yashwant Kumar Mahto, AWS, OCI, Cloud, DevOps, Networking, Cybersecurity, Terraform, Docker, Bhopal",
    },
    db: {
      endpoint: "https://ep-lucky-unit-biubdh0t-pooler.c-5.ap-southeast-1.aws.neon.tech",
      apiKey: "",
      connectionString: "",
      web3formsKey: "",
    },
  };
}
