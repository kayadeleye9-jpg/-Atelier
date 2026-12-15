window.AWS_DATA = {
  id: 'aws',
  title: 'AWS Solutions Architect — Associate (SAA-C03)',
  breadcrumb: 'Cloud Architecture Track',
  categories: [
    'Secure Architectures',
    'Resilient Architectures',
    'High-Performing Architectures',
    'Cost-Optimized Architectures'
  ],
  flashcards: [
    {
      id: 'aws-fc-1',
      category: 'Secure Architectures',
      front: 'Security Group vs. Network ACL (NACL)',
      frontSub: 'How do they differ in statefulness and evaluation?',
      back: 'Security Groups are stateful (allow rules only) at the ENI/instance level; NACLs are stateless (allow + deny rules) at the subnet level.',
      detail: 'Because NACLs are stateless, you must explicitly allow both inbound and outbound ephemeral ports (1024–65535) for return traffic. NACL rules are evaluated in numerical order.'
    },
    {
      id: 'aws-fc-2',
      category: 'Secure Architectures',
      front: 'IAM Role vs. IAM User for EC2 Applications',
      frontSub: 'How should an EC2 instance access S3 securely?',
      back: 'Attach an IAM Role (via an Instance Profile) to the EC2 instance.',
      detail: 'Never store static IAM access keys on EC2 instances. Instance profiles provide short-lived, automatically rotated temporary credentials via IMDSv2.'
    },
    {
      id: 'aws-fc-3',
      category: 'Secure Architectures',
      front: 'VPC Gateway Endpoint vs. Interface Endpoint',
      frontSub: 'Which AWS services use Gateway Endpoints?',
      back: 'Only Amazon S3 and DynamoDB use Gateway Endpoints (free, route-table based).',
      detail: 'Almost all other AWS services use Interface Endpoints powered by AWS PrivateLink (ENI with private IP, billed per hour + GB processed).'
    },
    {
      id: 'aws-fc-4',
      category: 'Secure Architectures',
      front: 'AWS Secrets Manager vs. SSM Parameter Store',
      frontSub: 'When is Secrets Manager required over Parameter Store?',
      back: 'Use Secrets Manager when you need built-in automatic secret rotation (e.g., RDS, Redshift, DocumentDB).',
      detail: 'SSM Parameter Store (Standard) is free for up to 10,000 parameters and supports KMS encryption via SecureString, making it great for config values without native rotation.'
    },
    {
      id: 'aws-fc-5',
      category: 'Secure Architectures',
      front: 'S3 Block Public Access + Bucket Policy vs. IAM Policy',
      frontSub: 'What happens if an explicit Deny exists anywhere?',
      back: 'An explicit Deny in any policy (SCP, Resource Policy, Identity Policy, or Permissions Boundary) always overrides an Allow.',
      detail: 'Within the same account, either an IAM policy OR a Bucket Policy can grant access. Cross-account access requires BOTH the IAM policy in the caller account and the Bucket Policy in the owner account.'
    },
    {
      id: 'aws-fc-6',
      category: 'Resilient Architectures',
      front: 'RDS Multi-AZ vs. RDS Read Replicas',
      frontSub: 'Which one is for Disaster Recovery vs. Read Scaling?',
      back: 'Multi-AZ = synchronous replication for High Availability & automatic failover. Read Replicas = asynchronous replication for read scaling.',
      detail: 'Multi-AZ standby instances cannot serve read traffic. Read Replicas can be promoted to standalone databases or placed in another AWS Region for cross-region DR.'
    },
    {
      id: 'aws-fc-7',
      category: 'Resilient Architectures',
      front: 'SQS Standard Queue vs. SQS FIFO Queue',
      frontSub: 'Compare ordering, delivery guarantees, and throughput.',
      back: 'Standard: at-least-once delivery, best-effort ordering, nearly unlimited TPS. FIFO: exactly-once processing, strict ordering, 300 TPS (3,000 with batching; higher with high-throughput mode).',
      detail: 'Use MessageGroupId in FIFO queues to preserve strict ordering per entity (e.g., per customer ID) while allowing parallel processing across groups.'
    },
    {
      id: 'aws-fc-8',
      category: 'Resilient Architectures',
      front: 'Route 53 Routing Policies: Failover vs. Weighted vs. Latency',
      frontSub: 'When do you use Failover routing?',
      back: 'Use Failover (Active-Passive) with Route 53 Health Checks to route traffic to a secondary DR site only when the primary endpoint fails.',
      detail: 'Use Latency-based routing for lowest user latency across regions, and Geolocation/Geoproximity for compliance or location-specific content.'
    },
    {
      id: 'aws-fc-9',
      category: 'Resilient Architectures',
      front: 'Pilot Light vs. Warm Standby vs. Multi-Site Active-Active',
      frontSub: 'Rank these DR strategies by RTO/RPO and cost.',
      back: 'Lowest cost/longest RTO: Backup & Restore → Pilot Light (core DB/data live, compute off) → Warm Standby (scaled-down full stack live) → Multi-Site Active-Active (near-zero RTO, highest cost).',
      detail: 'Pilot Light keeps data replicated (e.g., Aurora Global or RDS Read Replica) and provisions compute on failover; Warm Standby runs minimal capacity ready to scale immediately.'
    },
    {
      id: 'aws-fc-10',
      category: 'Resilient Architectures',
      front: 'S3 Versioning + Cross-Region Replication (CRR)',
      frontSub: 'What is a prerequisite for enabling S3 Replication?',
      back: 'S3 Versioning must be enabled on both the source and destination buckets.',
      detail: 'By default, S3 CRR replicates new objects only (use S3 Batch Replication for existing objects). Delete markers are not replicated by default unless configured.'
    },
    {
      id: 'aws-fc-11',
      category: 'High-Performing Architectures',
      front: 'Application Load Balancer (ALB) vs. Network Load Balancer (NLB)',
      frontSub: 'Layer 7 vs. Layer 4 routing capabilities.',
      back: 'ALB operates at Layer 7 (HTTP/HTTPS, path/host/header routing, WebSockets, Lambda targets). NLB operates at Layer 4 (TCP/UDP/TLS, static Elastic IPs, ultra-low latency, millions of RPS).',
      detail: 'Choose NLB when you need static IP addresses, extreme throughput, or non-HTTP TCP/UDP protocols; choose ALB for microservices and content-based routing.'
    },
    {
      id: 'aws-fc-12',
      category: 'High-Performing Architectures',
      front: 'EBS vs. EFS vs. FSx for Lustre',
      frontSub: 'Pick the right block or file storage for EC2.',
      back: 'EBS: single-AZ block storage (high IOPS, boot volumes). EFS: serverless multi-AZ NFS file system for Linux. FSx for Lustre: ultra-high-performance POSIX storage for HPC/ML.',
      detail: 'EFS scales elastically without provisioning capacity and supports concurrent access from thousands of EC2 instances or Lambda functions across AZs.'
    },
    {
      id: 'aws-fc-13',
      category: 'High-Performing Architectures',
      front: 'CloudFront + Origin Access Control (OAC)',
      frontSub: 'How do you restrict S3 bucket access to CloudFront only?',
      back: 'Keep the S3 bucket completely private and configure CloudFront Origin Access Control (OAC) with a matching S3 bucket policy.',
      detail: 'OAC replaces the legacy Origin Access Identity (OAI) and supports SSE-KMS encrypted S3 objects as well as all AWS Regions.'
    },
    {
      id: 'aws-fc-14',
      category: 'High-Performing Architectures',
      front: 'DynamoDB DAX vs. ElastiCache',
      frontSub: 'When should you use DAX instead of ElastiCache?',
      back: 'Use DynamoDB Accelerator (DAX) for microsecond read caching that is API-compatible with DynamoDB without changing application query logic.',
      detail: 'Use ElastiCache (Redis/Valkey or Memcached) for caching relational DB queries, session state, leaderboards, or complex data structures.'
    },
    {
      id: 'aws-fc-15',
      category: 'High-Performing Architectures',
      front: 'AWS Global Accelerator vs. Amazon CloudFront',
      frontSub: 'Both improve global performance—how do they differ?',
      back: 'CloudFront caches static/dynamic HTTP content at Edge Locations. Global Accelerator routes any TCP/UDP traffic over the AWS private backbone using 2 static Anycast IPs.',
      detail: 'Use Global Accelerator for non-HTTP workloads (gaming, IoT, VoIP) or when clients require whitelisted static Anycast IP addresses.'
    },
    {
      id: 'aws-fc-16',
      category: 'Cost-Optimized Architectures',
      front: 'S3 Intelligent-Tiering vs. S3 Lifecycle Policies',
      frontSub: 'When should you choose Intelligent-Tiering?',
      back: 'Use S3 Intelligent-Tiering when object access patterns are unknown or unpredictable.',
      detail: 'It automatically moves objects between Frequent, Infrequent, and Archive Instant Access tiers with zero retrieval fees (for a small monthly monitoring fee per object ≥128 KB).'
    },
    {
      id: 'aws-fc-17',
      category: 'Cost-Optimized Architectures',
      front: 'Compute Savings Plans vs. EC2 Instance Savings Plans',
      frontSub: 'Flexibility vs. maximum discount.',
      back: 'Compute Savings Plans apply across EC2 (any family/region), Fargate, and Lambda (up to 66% off). EC2 Instance Savings Plans lock to an instance family in one region (up to 72% off).',
      detail: 'Both offer 1-year or 3-year terms. For stateless, fault-tolerant batch/CI workloads, Spot Instances can save up to 90%.'
    },
    {
      id: 'aws-fc-18',
      category: 'Cost-Optimized Architectures',
      front: 'NAT Gateway Data Transfer Cost Optimization',
      frontSub: 'How do you eliminate NAT Gateway charges when EC2 in private subnets accesses S3?',
      back: 'Create an S3 Gateway VPC Endpoint in the route table.',
      detail: 'Traffic through a NAT Gateway incurs hourly + per-GB data processing fees. An S3 or DynamoDB Gateway Endpoint is completely free and keeps traffic on the AWS network.'
    },
    {
      id: 'aws-fc-19',
      category: 'Cost-Optimized Architectures',
      front: 'DynamoDB On-Demand vs. Provisioned + Auto Scaling',
      frontSub: 'Which capacity mode is cheaper for predictable steady traffic?',
      back: 'Provisioned capacity with Auto Scaling (plus Reserved Capacity) is significantly cheaper for predictable, steady workloads.',
      detail: 'Choose On-Demand capacity for spiky, unpredictable, or new workloads where traffic patterns are unknown.'
    },
    {
      id: 'aws-fc-20',
      category: 'Cost-Optimized Architectures',
      front: 'AWS Cost Explorer vs. AWS Budgets',
      frontSub: 'Analysis vs. proactive alerting.',
      back: 'Cost Explorer visualizes and forecasts historical/current spend. AWS Budgets sets thresholds and sends alerts (or triggers automated IAM/EC2 actions) when spend or usage approaches a limit.',
      detail: 'Use AWS Compute Optimizer to get ML-based right-sizing recommendations for EC2, EBS, Lambda, and ECS.'
    }
  ],
  quiz: [
    {
      id: 'aws-q-1',
      category: 'Secure Architectures',
      question: 'A company runs an application on Amazon EC2 instances in a private subnet that needs to read and write objects in an Amazon S3 bucket. Security policy forbids storing long-term credentials on instances and forbids internet-bound traffic. What should a Solutions Architect recommend?',
      options: [
        'Attach an IAM Role to the EC2 instances and create an S3 Gateway VPC Endpoint.',
        'Store an IAM user access key in AWS Systems Manager Parameter Store and route traffic through a NAT Gateway.',
        'Attach an IAM Role to the EC2 instances and route traffic through an Internet Gateway.',
        'Create an S3 Interface VPC Endpoint and embed KMS keys in the application code.'
      ],
      answer: 0,
      explanation: 'An IAM Role (via Instance Profile) provides temporary rotated credentials without storing static keys, and an S3 Gateway VPC Endpoint routes S3 traffic privately over the AWS backbone at no extra cost.'
    },
    {
      id: 'aws-q-2',
      category: 'Secure Architectures',
      question: 'A web tier runs in public subnets behind an Application Load Balancer, and an RDS PostgreSQL database runs in private subnets. How should you configure security so ONLY the web tier EC2 instances can connect to the database on port 5432?',
      options: [
        'Configure the RDS Security Group to allow inbound TCP 5432 from the web tier Security Group ID.',
        'Configure a Network ACL on the private subnet to allow inbound TCP 5432 from 0.0.0.0/0.',
        'Configure the RDS Security Group to allow inbound TCP 5432 from the ALB Security Group ID.',
        'Place the RDS database in the same public subnet and restrict access with an IAM policy.'
      ],
      answer: 0,
      explanation: 'Security Groups can reference other Security Groups by ID, dynamically permitting traffic from any EC2 instance in the web tier regardless of IP changes from Auto Scaling.'
    },
    {
      id: 'aws-q-3',
      category: 'Secure Architectures',
      question: 'An organization wants to enforce that no AWS account in their AWS Organization can ever disable AWS CloudTrail or launch EC2 instances outside us-east-1 and ca-central-1—even by an account Administrator. Which feature satisfies this?',
      options: [
        'Service Control Policies (SCPs) attached at the Organization Root or OU.',
        'IAM Permissions Boundaries attached to every IAM user.',
        'AWS Config Managed Rules with manual remediation.',
        'Security Groups restricting outbound API calls.'
      ],
      answer: 0,
      explanation: 'SCPs set the maximum available permissions for all accounts in an Organization, overriding even the root user and AdministratorAccess policies inside member accounts.'
    },
    {
      id: 'aws-q-4',
      category: 'Secure Architectures',
      question: 'A compliance team requires that an Amazon RDS MySQL database password be rotated automatically every 30 days without manual intervention or application downtime. Which service should you use?',
      options: [
        'AWS Secrets Manager',
        'AWS Systems Manager Parameter Store (Standard)',
        'AWS KMS Customer Managed Keys',
        'AWS Certificate Manager (ACM)'
      ],
      answer: 0,
      explanation: 'AWS Secrets Manager provides native, built-in automatic rotation for RDS, Redshift, and DocumentDB credentials using managed Lambda rotation functions.'
    },
    {
      id: 'aws-q-5',
      category: 'Resilient Architectures',
      question: 'An e-commerce order processing system receives traffic spikes during flash sales. Orders must be processed strictly in the order they were placed per customer, and duplicate order processing must be prevented. Which messaging setup should you choose?',
      options: [
        'Amazon SQS FIFO queue using Customer ID as the MessageGroupId and content-based deduplication.',
        'Amazon SQS Standard queue with dead-letter queue enabled.',
        'Amazon SNS Standard topic subscribed directly to an Auto Scaling group.',
        'Amazon Kinesis Data Firehose writing to S3.'
      ],
      answer: 0,
      explanation: 'SQS FIFO guarantees strict ordering within each MessageGroupId (Customer ID) and provides exactly-once processing via deduplication.'
    },
    {
      id: 'aws-q-6',
      category: 'Resilient Architectures',
      question: 'A production application uses an Amazon RDS PostgreSQL database. Management requires automatic failover in under 2 minutes if an Availability Zone experiences an outage, with zero data loss (RPO = 0). What should you enable?',
      options: [
        'RDS Multi-AZ deployment',
        'RDS Read Replica in the same Region',
        'Automated daily RDS snapshots copied to another Region',
        'ElastiCache for Redis in front of RDS'
      ],
      answer: 0,
      explanation: 'RDS Multi-AZ synchronously replicates data to a standby instance in another AZ, providing RPO = 0 and automatic DNS failover typically within 60–120 seconds.'
    },
    {
      id: 'aws-q-7',
      category: 'Resilient Architectures',
      question: 'A company hosts a static website on S3 in us-east-1 and has a backup bucket in ca-central-1. They must replicate all newly uploaded objects to ca-central-1 automatically for compliance. What must be enabled on both buckets first?',
      options: [
        'S3 Versioning',
        'S3 Object Lock',
        'S3 Transfer Acceleration',
        'S3 Intelligent-Tiering'
      ],
      answer: 0,
      explanation: 'S3 Cross-Region Replication (CRR) requires S3 Versioning to be enabled on both the source and destination buckets.'
    },
    {
      id: 'aws-q-8',
      category: 'Resilient Architectures',
      question: 'An application requires an RTO of less than 1 minute and an RPO of seconds across two AWS Regions, while serving users from the nearest healthy Region. Which Route 53 routing policy combined with Aurora Global Database fits best?',
      options: [
        'Latency-based routing with Route 53 Health Checks',
        'Simple routing with a single A record',
        'Multivalue answer routing without health checks',
        'Failover routing with an S3 static website'
      ],
      answer: 0,
      explanation: 'Latency-based routing with health checks directs users to the lowest-latency healthy Region and automatically shifts traffic away if a Region fails.'
    },
    {
      id: 'aws-q-9',
      category: 'High-Performing Architectures',
      question: 'A company is migrating a legacy financial application that communicates over raw TCP on port 9000 and requires clients to whitelist two static IP addresses. Which load balancer should you place in front of the EC2 Auto Scaling group?',
      options: [
        'Network Load Balancer (NLB) with Elastic IP addresses',
        'Application Load Balancer (ALB) with AWS WAF',
        'Classic Load Balancer in HTTP mode',
        'Amazon API Gateway HTTP API'
      ],
      answer: 0,
      explanation: 'NLB operates at Layer 4 (TCP/UDP), supports static Elastic IPs per Availability Zone, and handles millions of requests per second with ultra-low latency.'
    },
    {
      id: 'aws-q-10',
      category: 'High-Performing Architectures',
      question: 'A microservices application runs on EC2 instances across three Availability Zones and needs a shared POSIX-compliant file system that scales elastically as files are added without pre-provisioning storage. Which service should you use?',
      options: [
        'Amazon EFS',
        'Amazon EBS gp3 with Multi-Attach',
        'Amazon S3 mounted via third-party FUSE',
        'EC2 Instance Store'
      ],
      answer: 0,
      explanation: 'Amazon EFS is a serverless, elastic NFS file system accessible concurrently across multiple AZs and EC2 instances without provisioning capacity.'
    },
    {
      id: 'aws-q-11',
      category: 'High-Performing Architectures',
      question: 'An application reads from DynamoDB millions of times per day, causing occasional read throttling and needing microsecond read latency. Read items are mostly unchanged for several minutes, and the team wants minimal code changes. What should you deploy?',
      options: [
        'Amazon DynamoDB Accelerator (DAX)',
        'Amazon ElastiCache for Memcached',
        'Amazon CloudFront in front of DynamoDB',
        'RDS Read Replicas'
      ],
      answer: 0,
      explanation: 'DAX is an in-memory write-through cache that is API-compatible with DynamoDB, delivering microsecond read latency with minimal SDK changes.'
    },
    {
      id: 'aws-q-12',
      category: 'High-Performing Architectures',
      question: 'A global media platform serves large video files stored in a private S3 bucket to users worldwide. How can you minimize latency and egress cost while ensuring users cannot bypass the CDN to access S3 directly?',
      options: [
        'Deploy Amazon CloudFront with Origin Access Control (OAC) and a restrictive S3 bucket policy.',
        'Enable S3 Static Website Hosting and point Route 53 directly to the S3 bucket.',
        'Create S3 Cross-Region Replication to every AWS Region and expose public URLs.',
        'Use AWS Global Accelerator pointing to an S3 Gateway Endpoint.'
      ],
      answer: 0,
      explanation: 'CloudFront caches content at edge locations globally, and Origin Access Control (OAC) ensures only CloudFront can fetch objects from the private S3 bucket.'
    },
    {
      id: 'aws-q-13',
      category: 'Cost-Optimized Architectures',
      question: 'A data lake stores 80 TB of analytics files in Amazon S3. Access patterns are unpredictable—some files are queried heavily for a week, then untouched for months, then queried again. Which S3 storage class minimizes cost with zero retrieval fees?',
      options: [
        'S3 Intelligent-Tiering',
        'S3 Glacier Deep Archive',
        'S3 Standard-IA',
        'S3 One Zone-IA'
      ],
      answer: 0,
      explanation: 'S3 Intelligent-Tiering automatically moves objects between access tiers based on usage without retrieval fees, ideal for unknown or changing access patterns.'
    },
    {
      id: 'aws-q-14',
      category: 'Cost-Optimized Architectures',
      question: 'A company runs a steady-state containerized API on AWS Fargate and several AWS Lambda functions, and expects to migrate some workloads between Regions over the next 3 years. Which commitment option maximizes savings while preserving flexibility?',
      options: [
        'Compute Savings Plans (3-year term)',
        'EC2 Instance Savings Plans',
        'Standard Reserved Instances for EC2',
        'On-Demand Capacity Reservations'
      ],
      answer: 0,
      explanation: 'Compute Savings Plans automatically apply across EC2 (any family/Region), AWS Fargate, and AWS Lambda, offering up to 66% savings with full architectural flexibility.'
    },
    {
      id: 'aws-q-15',
      category: 'Cost-Optimized Architectures',
      question: 'A batch video-transcoding job runs on EC2 instances, reads chunks from S3, and checkpoints progress every 2 minutes so interrupted jobs can resume cleanly. Which EC2 purchasing option reduces compute cost the most?',
      options: [
        'EC2 Spot Instances',
        'Dedicated Hosts',
        'On-Demand Instances',
        'Convertible Reserved Instances'
      ],
      answer: 0,
      explanation: 'Fault-tolerant, checkpointed batch workloads are the ideal use case for EC2 Spot Instances, which offer up to 90% discount compared to On-Demand.'
    },
    {
      id: 'aws-q-16',
      category: 'Cost-Optimized Architectures',
      question: 'A team notices high monthly NAT Gateway data processing charges. Investigation shows EC2 instances in private subnets are downloading 50 TB/month of datasets from Amazon S3 in the same Region. How can you eliminate this cost?',
      options: [
        'Add an S3 Gateway VPC Endpoint and update the private subnet route tables.',
        'Replace the NAT Gateway with a larger NAT Instance.',
        'Move the EC2 instances into public subnets.',
        'Enable S3 Transfer Acceleration on the bucket.'
      ],
      answer: 0,
      explanation: 'An S3 Gateway VPC Endpoint is free and routes S3 traffic directly over the AWS network, bypassing the NAT Gateway entirely.'
    }
  ],
  references: [
    {
      title: 'Amazon S3 Storage Classes',
      headers: ['Storage Class', 'Use Case', 'Min Duration', 'Retrieval Fee'],
      rows: [
        ['S3 Standard', 'Frequently accessed data', 'None', 'None'],
        ['S3 Intelligent-Tiering', 'Unknown / changing access', 'None', 'None (monitoring fee)'],
        ['S3 Standard-IA', 'Infrequent, rapid access', '30 days', 'Per GB retrieved'],
        ['S3 Glacier Instant Retrieval', 'Archive needing ms access', '90 days', 'Per GB retrieved'],
        ['S3 Glacier Deep Archive', 'Long-term compliance (7–10 yr)', '180 days', '12–48 hr restore']
      ]
    },
    {
      title: 'Compute & Load Balancing Decision Matrix',
      headers: ['Service', 'Layer / Type', 'Key Strength'],
      rows: [
        ['ALB', 'Layer 7 (HTTP/S)', 'Host/path routing, WebSockets, OIDC auth, WAF'],
        ['NLB', 'Layer 4 (TCP/UDP)', 'Static Elastic IPs, ultra-low latency, millions RPS'],
        ['Lambda', 'Serverless FaaS', 'Event-driven, max 15 min timeout, pay-per-invoke'],
        ['ECS / Fargate', 'Containers', 'Serverless containers, long-running tasks, no EC2 ops']
      ]
    },
    {
      title: 'Database Selection Guide',
      headers: ['Service', 'Model', 'Best For'],
      rows: [
        ['RDS Multi-AZ', 'Relational', 'Managed SQL with synchronous HA & auto-failover'],
        ['Aurora', 'Relational (Cloud)', '5x MySQL / 3x Postgres throughput, up to 15 replicas'],
        ['DynamoDB', 'NoSQL Key-Value', 'Single-digit ms latency at any scale, serverless'],
        ['ElastiCache', 'In-Memory', 'Sub-ms caching, session stores, leaderboards (Redis/Valkey)']
      ]
    },
    {
      title: 'Security & Networking Essentials',
      headers: ['Tool', 'Scope', 'Exam Rule of Thumb'],
      rows: [
        ['Security Group', 'Instance / ENI', 'Stateful, Allow rules only, can reference SG IDs'],
        ['Network ACL', 'Subnet', 'Stateless, Allow & Deny, rule # order, ephemeral ports'],
        ['Gateway Endpoint', 'VPC Route Table', 'Free; ONLY for S3 and DynamoDB'],
        ['Interface Endpoint', 'ENI (PrivateLink)', 'Private IP for almost all other AWS services']
      ]
    }
  ]
};
