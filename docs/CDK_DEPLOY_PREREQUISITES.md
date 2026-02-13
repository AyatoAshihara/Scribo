# CDK Deploy Prerequisites (Lambda HTTP API)

このドキュメントは、`ScriboLambdaHttpApiStack` を `cdk deploy` するための前提条件と、必要な context / 環境変数を明文化したものです。

## 対象スタック
- `ScriboLambdaHttpApiStack` (HTTP API + Lambda Web Adapter)
- 既存: `ScriboEcrStack`, `ScriboAppRunnerStack`, `ScriboGitHubOidcStack`

## 前提条件
- AWS CLI が設定済み (対象アカウント/リージョン)
- Docker が利用可能 (DockerImageFunction のアセットビルドに必要)
- `backend/` 配下で `npm install` 済み

## 必須 context / 環境変数

`ScriboLambdaHttpApiStack` は以下の値を参照します。context が優先され、未指定の場合は環境変数、最後にデフォルト値が使われます。

### DynamoDB
- `scribo:examTableName` または `DYNAMODB_EXAM_TABLE`
  - 既定値: `scribo-ipa`
- `scribo:submissionTableName` または `DYNAMODB_SUBMISSION_TABLE`
  - 既定値: `BackendStack-SubmissionTable33F44FF8-18BO8KQ7XEI4V`
- `scribo:modulesTableName` または `DYNAMODB_MODULES_TABLE`
  - 既定値: `ScriboModulesTable`
- `scribo:designsTableName` または `DYNAMODB_DESIGNS_TABLE`
  - 既定値: `DesignsTable`
- `scribo:interviewSessionTableName` または `DYNAMODB_INTERVIEW_SESSION_TABLE`
  - 既定値: `InterviewSessionsTable`

### S3
- `scribo:essayBucketName` または `ESSAY_BUCKET_NAME`
  - 既定値: `scribo-essay-evaluator`

### Bedrock
- `scribo:bedrockModelId` または `BEDROCK_MODEL_ID`
  - 既定値: `anthropic.claude-3-5-sonnet-20240620-v1:0`

## 実行例

### context を使う場合
```
cdk deploy ScriboLambdaHttpApiStack \
  -c scribo:examTableName=scribo-ipa \
  -c scribo:submissionTableName=BackendStack-SubmissionTable33F44FF8-18BO8KQ7XEI4V \
  -c scribo:modulesTableName=ScriboModulesTable \
  -c scribo:designsTableName=DesignsTable \
  -c scribo:interviewSessionTableName=InterviewSessionsTable \
  -c scribo:essayBucketName=scribo-essay-evaluator \
  -c scribo:bedrockModelId=anthropic.claude-3-5-sonnet-20240620-v1:0
```

### 環境変数を使う場合
```
set DYNAMODB_EXAM_TABLE=scribo-ipa
set DYNAMODB_SUBMISSION_TABLE=BackendStack-SubmissionTable33F44FF8-18BO8KQ7XEI4V
set DYNAMODB_MODULES_TABLE=ScriboModulesTable
set DYNAMODB_DESIGNS_TABLE=DesignsTable
set DYNAMODB_INTERVIEW_SESSION_TABLE=InterviewSessionsTable
set ESSAY_BUCKET_NAME=scribo-essay-evaluator
set BEDROCK_MODEL_ID=anthropic.claude-3-5-sonnet-20240620-v1:0
cdk deploy ScriboLambdaHttpApiStack
```

## 注意事項
- `AWS_REGION` は Lambda の予約環境変数のため **設定しない** こと。
- 本番運用時はデフォルト値を使わず、context で明示することを推奨。

## 参照
- AWS Lambda Web Adapter: https://github.com/awslabs/aws-lambda-web-adapter
