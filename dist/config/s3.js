"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.S3_BUCKET = exports.s3 = void 0;
exports.isS3Configured = isS3Configured;
const aws_sdk_1 = __importDefault(require("aws-sdk"));
aws_sdk_1.default.config.update({
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.AWS_REGION || 'ap-south-1',
});
exports.s3 = new aws_sdk_1.default.S3();
exports.S3_BUCKET = process.env.AWS_S3_BUCKET || 'caterpos-receipts';
function isS3Configured() {
    const key = process.env.AWS_ACCESS_KEY_ID || '';
    return !!(key && !key.startsWith('xxx'));
}
