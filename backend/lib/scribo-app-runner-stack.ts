import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as apprunner from 'aws-cdk-lib/aws-apprunner';
import * as ecr from 'aws-cdk-lib/aws-ecr';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as s3 from 'aws-cdk-lib/aws-s3';

export interface ScriboAppRunnerStackProps extends cdk.StackProps {
  repository: ecr.IRepository;
}

export class ScriboAppRunnerStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: ScriboAppRunnerStackProps) {
    super(scope, id, props);

    const { repository } = props;

    // ==========================================================================
    // 1. IAM Role for App Runner Instance
    // ==========================================================================
    const instanceRole = new iam.Role(this, 'AppRunnerInstanceRole', {
      assumedBy: new iam.ServicePrincipal('tasks.apprunner.amazonaws.com'),
    });

    // DynamoDB Permissions
    const examTable = dynamodb.Table.fromTableName(this, 'ExamTable', 'scribo-ipa');
    const submissionTable = dynamodb.Table.fromTableName(this, 'SubmissionTable', 'BackendStack-SubmissionTable33F44FF8-18BO8KQ7XEI4V');
    const modulesTable = dynamodb.Table.fromTableName(this, 'ModulesTable', 'ModulesTable');
    const designsTable = dynamodb.Table.fromTableName(this, 'DesignsTable', 'DesignsTable');
    const interviewSessionsTable = dynamodb.Table.fromTableName(this, 'InterviewSessionsTable', 'InterviewSessionsTable');

    examTable.grantReadData(instanceRole);
    submissionTable.grantReadWriteData(instanceRole);
    modulesTable.grantReadWriteData(instanceRole);
    designsTable.grantReadWriteData(instanceRole);
    interviewSessionsTable.grantReadWriteData(instanceRole);

    // S3 Permissions
    const essayBucket = s3.Bucket.fromBucketName(this, 'EssayBucket', 'scribo-essay-evaluator');
    essayBucket.grantRead(instanceRole);

    // Bedrock Permissions
    instanceRole.addToPolicy(new iam.PolicyStatement({
      actions: ['bedrock:InvokeModel', 'bedrock:InvokeModelWithResponseStream'],
      resources: ['*'],
    }));

    // ECR Access Role (for App Runner to pull image)
    const accessRole = new iam.Role(this, 'AppRunnerAccessRole', {
      assumedBy: new iam.ServicePrincipal('build.apprunner.amazonaws.com'),
    });
    repository.grantPull(accessRole);

    // ==========================================================================
    // 2. App Runner Service
    // ==========================================================================
    const autoScalingConfiguration = new apprunner.CfnAutoScalingConfiguration(this, 'AutoScalingConfiguration', {
      autoScalingConfigurationName: 'scribo-auto-scaling',
      maxConcurrency: 100,
      maxSize: 5,
      minSize: 1,
    });

    const service = new apprunner.CfnService(this, 'ScriboAppRunnerService', {
      serviceName: 'scribo-app-runner',
      sourceConfiguration: {
        authenticationConfiguration: {
          accessRoleArn: accessRole.roleArn,
        },
        imageRepository: {
          imageIdentifier: `${repository.repositoryUri}:latest`,
          imageRepositoryType: 'ECR',
          imageConfiguration: {
            port: '8000',
            runtimeEnvironmentVariables: [
              { name: 'AWS_REGION', value: this.region },
              { name: 'DYNAMODB_EXAM_TABLE', value: 'scribo-ipa' },
              { name: 'DYNAMODB_SUBMISSION_TABLE', value: 'BackendStack-SubmissionTable33F44FF8-18BO8KQ7XEI4V' },
              { name: 'DYNAMODB_INTERVIEW_SESSION_TABLE', value: 'InterviewSessionsTable' },
              { name: 'BEDROCK_MODEL_ID', value: 'anthropic.claude-3-5-sonnet-20240620-v1:0' },
            ],
          },
        },
        autoDeploymentsEnabled: true,
      },
      instanceConfiguration: {
        cpu: '512', // 0.5 vCPU
        memory: '1024', // 1 GB
        instanceRoleArn: instanceRole.roleArn,
      },
      autoScalingConfigurationArn: autoScalingConfiguration.attrAutoScalingConfigurationArn,
      healthCheckConfiguration: {
        protocol: 'HTTP',
        path: '/health',
        interval: 10,
        timeout: 5,
        healthyThreshold: 1,
        unhealthyThreshold: 5,
      },
    });

    // ==========================================================================
    // 3. Outputs
    // ==========================================================================
    new cdk.CfnOutput(this, 'AppRunnerServiceUrl', {
      value: `https://${service.attrServiceUrl}`,
      description: 'App Runner Service URL',
      exportName: 'ScriboAppRunnerUrl',
    });
  }
}
