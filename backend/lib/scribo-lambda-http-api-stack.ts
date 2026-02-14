import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as apigwv2 from 'aws-cdk-lib/aws-apigatewayv2';
import * as apigwv2Integrations from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import * as apigwv2Authorizers from 'aws-cdk-lib/aws-apigatewayv2-authorizers';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as path from 'path';

export interface ScriboLambdaHttpApiStackProps extends cdk.StackProps {
  examTableName?: string;
  submissionTableName?: string;
  modulesTableName?: string;
  designsTableName?: string;
  interviewSessionTableName?: string;
  essayBucketName?: string;
  bedrockModelId?: string;
  userPoolId?: string;
  enableAuth?: boolean;
}

export class ScriboLambdaHttpApiStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: ScriboLambdaHttpApiStackProps) {
    super(scope, id, props);

    const examTableName = props.examTableName ?? 'scribo-ipa';
    const submissionTableName =
      props.submissionTableName ?? 'BackendStack-SubmissionTable33F44FF8-18BO8KQ7XEI4V';
    const modulesTableName = props.modulesTableName ?? 'ScriboModulesTable';
    const designsTableName = props.designsTableName ?? 'DesignsTable';
    const interviewSessionTableName =
      props.interviewSessionTableName ?? 'InterviewSessionsTable';
    const essayBucketName = props.essayBucketName ?? 'scribo-essay-evaluator';
    const bedrockModelId =
      props.bedrockModelId ?? 'anthropic.claude-3-5-sonnet-20240620-v1:0';

    const apiFunction = new lambda.DockerImageFunction(this, 'ScriboApiFunction', {
      code: lambda.DockerImageCode.fromImageAsset(path.join(__dirname, '../../app'), {
        file: 'Dockerfile.lambda',
      }),
      memorySize: 1024,
      timeout: cdk.Duration.seconds(90),
      environment: {
        DYNAMODB_EXAM_TABLE: examTableName,
        DYNAMODB_SUBMISSION_TABLE: submissionTableName,
        DYNAMODB_MODULES_TABLE: modulesTableName,
        DYNAMODB_DESIGNS_TABLE: designsTableName,
        DYNAMODB_INTERVIEW_SESSION_TABLE: interviewSessionTableName,
        BEDROCK_MODEL_ID: bedrockModelId,
      },
    });

    const examTable = dynamodb.Table.fromTableName(this, 'ExamTable', examTableName);
    const submissionTable = dynamodb.Table.fromTableName(
      this,
      'SubmissionTable',
      submissionTableName
    );
    const modulesTable = props.modulesTableName
      ? dynamodb.Table.fromTableName(this, 'ModulesTable', modulesTableName)
      : new dynamodb.Table(this, 'ModulesTable', {
          tableName: modulesTableName,
          partitionKey: { name: 'user_id', type: dynamodb.AttributeType.STRING },
          sortKey: { name: 'module_id', type: dynamodb.AttributeType.STRING },
          billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
          removalPolicy: cdk.RemovalPolicy.DESTROY,
        });
    const designsTable = dynamodb.Table.fromTableName(this, 'DesignsTable', designsTableName);
    const interviewTable = dynamodb.Table.fromTableName(
      this,
      'InterviewSessionsTable',
      interviewSessionTableName
    );

    examTable.grantReadData(apiFunction);
    submissionTable.grantReadWriteData(apiFunction);
    modulesTable.grantReadWriteData(apiFunction);
    designsTable.grantReadWriteData(apiFunction);
    interviewTable.grantReadWriteData(apiFunction);

    const essayBucket = s3.Bucket.fromBucketName(this, 'EssayBucket', essayBucketName);
    essayBucket.grantRead(apiFunction);

    apiFunction.addToRolePolicy(
      new iam.PolicyStatement({
        actions: ['bedrock:InvokeModel', 'bedrock:InvokeModelWithResponseStream'],
        resources: ['*'],
      })
    );

    const httpApi = new apigwv2.HttpApi(this, 'ScriboHttpApi', {
      corsPreflight: {
        allowOrigins: ['*'],
        allowMethods: [apigwv2.CorsHttpMethod.ANY],
        allowHeaders: ['*'],
      },
    });

    const integration = new apigwv2Integrations.HttpLambdaIntegration(
      'ScriboApiIntegration',
      apiFunction
    );

    // Optional: Cognito JWT Authorizer
    let authorizer: apigwv2Authorizers.HttpJwtAuthorizer | undefined;
    if (props.enableAuth && props.userPoolId) {
      const userPool = cognito.UserPool.fromUserPoolId(this, 'UserPool', props.userPoolId);
      const userPoolClientId = cdk.Fn.importValue('ScriboUserPoolClientId');

      authorizer = new apigwv2Authorizers.HttpJwtAuthorizer(
        'CognitoAuthorizer',
        `https://cognito-idp.${this.region}.amazonaws.com/${userPool.userPoolId}`, {
        jwtAudience: [userPoolClientId],
        }
      );
    }

    // Public routes (no auth)
    httpApi.addRoutes({
      path: '/',
      methods: [apigwv2.HttpMethod.ANY],
      integration,
    });

    httpApi.addRoutes({
      path: '/api/health',
      methods: [apigwv2.HttpMethod.GET],
      integration,
    });

    httpApi.addRoutes({
      path: '/api/exams',
      methods: [apigwv2.HttpMethod.GET],
      integration,
    });

    // Protected routes (with auth if enabled)
    const protectedRoutes = [
      '/api/answers',
      '/api/scoring',
      '/api/modules',
      '/api/designs',
      '/api/interview',
    ];

    protectedRoutes.forEach((route) => {
      httpApi.addRoutes({
        path: `${route}/{proxy+}`,
        methods: [apigwv2.HttpMethod.ANY],
        integration,
        authorizer: authorizer,
      });
    });

    // Fallback route
    httpApi.addRoutes({
      path: '/{proxy+}',
      methods: [apigwv2.HttpMethod.ANY],
      integration,
    });

    new cdk.CfnOutput(this, 'HttpApiUrl', {
      value: httpApi.url ?? 'unknown',
      description: 'HTTP API endpoint for Scribo FastAPI (Lambda Web Adapter)',
      exportName: 'ScriboLambdaHttpApiUrl',
    });
  }
}
