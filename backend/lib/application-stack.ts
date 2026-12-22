import * as path from 'node:path';
import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as nodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import * as apigw from 'aws-cdk-lib/aws-apigatewayv2';
import * as integrations from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import * as authorizers from 'aws-cdk-lib/aws-apigatewayv2-authorizers';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';
import * as budgets from 'aws-cdk-lib/aws-budgets';
import * as ses from 'aws-cdk-lib/aws-ses';

export class ApplicationStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const table = new dynamodb.Table(this, 'BoardTable', {
      tableName: 'ohshitidonthavea-board',
      partitionKey: { name: 'pk', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'sk', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
      deletionProtection: true,
      pointInTimeRecoverySpecification: { pointInTimeRecoveryEnabled: true },
      timeToLiveAttribute: 'ttl',
    });
    table.addGlobalSecondaryIndex({
      indexName: 'NewIndex',
      partitionKey: { name: 'gsi1pk', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'gsi1sk', type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.ALL,
    });
    table.addGlobalSecondaryIndex({
      indexName: 'TopIndex',
      partitionKey: { name: 'gsi2pk', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'gsi2sk', type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    const fingerprintSecret = new secretsmanager.Secret(this, 'FingerprintSalt', {
      secretName: 'ohshitidonthavea/fingerprint-salt',
      description: 'HMAC salt for visitor fingerprints. Raw IP addresses are not stored.',
      generateSecretString: { passwordLength: 48, excludePunctuation: true },
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    const userPool = new cognito.UserPool(this, 'ModeratorPool', {
      userPoolName: 'ohshitidonthavea-moderators',
      selfSignUpEnabled: false,
      signInAliases: { email: true },
      autoVerify: { email: true },
      passwordPolicy: { minLength: 12, requireLowercase: true, requireUppercase: true, requireDigits: true, requireSymbols: true },
      accountRecovery: cognito.AccountRecovery.EMAIL_ONLY,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });
    const userPoolClient = userPool.addClient('ModeratorClient', {
      userPoolClientName: 'ohshitidonthavea-web',
      authFlows: { userSrp: true },
      preventUserExistenceErrors: true,
    });

    const origins = [
      'https://ohshitidonthavea.com',
      'https://www.ohshitidonthavea.com',
      'http://127.0.0.1:5173',
      'http://localhost:5173',
    ];
    const amplifyOrigin = this.node.tryGetContext('amplifyOrigin');
    if (typeof amplifyOrigin === 'string' && amplifyOrigin.startsWith('https://')) origins.push(amplifyOrigin);

    const notifyEmail = 'hawkinsmlh@gmail.com';
    const sharedEnv = {
      TABLE_NAME: table.tableName,
      FINGERPRINT_SECRET_ARN: fingerprintSecret.secretArn,
      ALLOWED_ORIGINS: origins.join(','),
      NOTE_NOTIFY_EMAIL: notifyEmail,
      NOTE_NOTIFY_FROM: notifyEmail,
    };

    const makeFn = (name: string, entry: string) => {
      const fn = new nodejs.NodejsFunction(this, name, {
        functionName: `ohshitidonthavea-${name}`,
        entry: path.join(__dirname, entry),
        runtime: lambda.Runtime.NODEJS_24_X,
        timeout: cdk.Duration.seconds(10),
        memorySize: 256,
        environment: sharedEnv,
        bundling: { minify: true, sourceMap: false },
        logRetention: logs.RetentionDays.ONE_MONTH,
      });
      table.grantReadWriteData(fn);
      fingerprintSecret.grantRead(fn);
      new cloudwatch.Alarm(this, `${name}Errors`, {
        alarmName: `ohshitidonthavea-${name}-errors`,
        metric: fn.metricErrors({ period: cdk.Duration.minutes(5) }),
        threshold: 5,
        evaluationPeriods: 1,
        treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
      });
      return fn;
    };

    const contributionsFn = makeFn('contributions', '../src/handlers/contributions/index.ts');
    const notifyIdentity = ses.EmailIdentity.fromEmailIdentityName(this, 'NotifyIdentity', notifyEmail);
    notifyIdentity.grantSendEmail(contributionsFn);
    const reactionsFn = makeFn('reactions', '../src/handlers/reactions/index.ts');
    const reportsFn = makeFn('reports', '../src/handlers/reports/index.ts');
    const statisticsFn = makeFn('statistics', '../src/handlers/statistics/index.ts');
    const adminFn = makeFn('admin', '../src/handlers/admin/index.ts');

    const api = new apigw.HttpApi(this, 'HttpApi', {
      apiName: 'ohshitidonthavea-api',
      corsPreflight: {
        allowOrigins: origins,
        allowHeaders: ['authorization', 'content-type'],
        allowMethods: [apigw.CorsHttpMethod.GET, apigw.CorsHttpMethod.POST, apigw.CorsHttpMethod.OPTIONS],
      },
    });

    const jwt = new authorizers.HttpUserPoolAuthorizer('ModeratorJwt', userPool, {
      userPoolClients: [userPoolClient],
    });

    api.addRoutes({ path: '/contributions', methods: [apigw.HttpMethod.GET, apigw.HttpMethod.POST], integration: new integrations.HttpLambdaIntegration('Contributions', contributionsFn) });
    api.addRoutes({ path: '/contributions/{id}/reactions', methods: [apigw.HttpMethod.POST], integration: new integrations.HttpLambdaIntegration('Reactions', reactionsFn) });
    api.addRoutes({ path: '/contributions/{id}/reports', methods: [apigw.HttpMethod.POST], integration: new integrations.HttpLambdaIntegration('Reports', reportsFn) });
    api.addRoutes({ path: '/statistics', methods: [apigw.HttpMethod.GET], integration: new integrations.HttpLambdaIntegration('StatisticsRead', statisticsFn) });
    api.addRoutes({ path: '/statistics/visits', methods: [apigw.HttpMethod.POST], integration: new integrations.HttpLambdaIntegration('StatisticsVisit', statisticsFn) });
    api.addRoutes({ path: '/admin/reports', methods: [apigw.HttpMethod.GET], integration: new integrations.HttpLambdaIntegration('AdminReports', adminFn), authorizer: jwt });
    api.addRoutes({ path: '/admin/contributions/{id}/decision', methods: [apigw.HttpMethod.POST], integration: new integrations.HttpLambdaIntegration('AdminDecision', adminFn), authorizer: jwt });

    const stage = api.defaultStage?.node.defaultChild as apigw.CfnStage | undefined;
    if (stage) {
      stage.defaultRouteSettings = {
        throttlingBurstLimit: 40,
        throttlingRateLimit: 20,
      };
    }

    new cloudwatch.Alarm(this, 'Api5xx', {
      alarmName: 'ohshitidonthavea-api-5xx',
      metric: new cloudwatch.Metric({
        namespace: 'AWS/ApiGateway',
        metricName: '5xx',
        dimensionsMap: { ApiId: api.apiId },
        statistic: 'Sum',
        period: cdk.Duration.minutes(5),
      }),
      threshold: 5,
      evaluationPeriods: 1,
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
    });

    const budgetEmail = this.node.tryGetContext('budgetEmail');
    if (typeof budgetEmail === 'string' && budgetEmail.includes('@')) {
      new budgets.CfnBudget(this, 'MonthlyBudget', {
        budget: {
          budgetName: 'ohshitidonthavea-monthly',
          budgetType: 'COST',
          timeUnit: 'MONTHLY',
          budgetLimit: { amount: 15, unit: 'USD' },
        },
        notificationsWithSubscribers: [
          {
            notification: { notificationType: 'ACTUAL', comparisonOperator: 'GREATER_THAN', threshold: 80 },
            subscribers: [{ subscriptionType: 'EMAIL', address: budgetEmail }],
          },
        ],
      });
    }

    const providerArn = this.node.tryGetContext('githubOidcProviderArn');
    if (typeof providerArn === 'string' && providerArn.startsWith('arn:aws:iam::')) {
      const provider = iam.OpenIdConnectProvider.fromOpenIdConnectProviderArn(this, 'GitHubOidc', providerArn);
      const deployRole = new iam.Role(this, 'GitHubDeployRole', {
        roleName: 'ohshitidonthavea-github-deploy',
        assumedBy: new iam.WebIdentityPrincipal(provider.openIdConnectProviderArn, {
          StringEquals: { 'token.actions.githubusercontent.com:aud': 'sts.amazonaws.com' },
          StringLike: { 'token.actions.githubusercontent.com:sub': 'repo:makeratplay/ohshitidonthavea:ref:refs/heads/main' },
        }),
        description: 'GitHub Actions deploy role for makeratplay/ohshitidonthavea on main',
      });
      deployRole.addToPolicy(new iam.PolicyStatement({
        actions: ['sts:AssumeRole'],
        resources: [`arn:aws:iam::${this.account}:role/cdk-*`],
      }));
      new cdk.CfnOutput(this, 'GitHubDeployRoleArn', { value: deployRole.roleArn });
    }

    new cdk.CfnOutput(this, 'ApiUrl', { value: api.apiEndpoint });
    new cdk.CfnOutput(this, 'AwsRegion', { value: this.region });
    new cdk.CfnOutput(this, 'UserPoolId', { value: userPool.userPoolId });
    new cdk.CfnOutput(this, 'UserPoolClientId', { value: userPoolClient.userPoolClientId });
    new cdk.CfnOutput(this, 'TableName', { value: table.tableName });
  }
}
