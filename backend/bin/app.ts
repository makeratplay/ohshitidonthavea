import * as cdk from 'aws-cdk-lib';
import { ApplicationStack } from '../lib/application-stack';

const app = new cdk.App();

cdk.Tags.of(app).add('Project', 'ohshitidonthavea');
cdk.Tags.of(app).add('Owner', 'makeratplay');
cdk.Tags.of(app).add('Environment', 'production');

new ApplicationStack(app, 'ohshitidonthavea-production', {
  stackName: 'ohshitidonthavea-production',
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    // The makeratplay profile has no region. Amplify and CDK bootstrap use us-east-1.
    region: process.env.CDK_DEFAULT_REGION || process.env.AWS_REGION || 'us-east-1',
  },
  description: 'Public corkboard API, data, and moderator sign-in for ohshitidonthavea.com',
});
