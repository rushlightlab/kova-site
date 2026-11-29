---
title: AWS S3
description: Connect Kova to Amazon S3 with a least-privilege IAM policy, the right region, and a CORS rule.
---

| Field                 | Value                                                |
| :-------------------- | :--------------------------------------------------- |
| Preset                | **AWS S3**                                           |
| Endpoint URL          | Leave empty                                          |
| Region                | The region your buckets live in, e.g. `eu-central-1` |
| Use path-style URLs   | Off                                                  |
| Access key and secret | From an IAM user's access key (below)                |

## One connection per region

Kova signs every request for the region set on the connection. `ListBuckets` shows buckets from all regions, but opening a bucket in a different region fails with a redirect or "must be addressed using the specified endpoint" error. Create one connection per region you use, and list that region's buckets under **Specific buckets** to keep the sidebar tidy.

## IAM policy

Create an IAM user for Kova, attach a policy like this one, and create an access key for it. Replace `my-bucket` with your bucket names:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ListBuckets",
      "Effect": "Allow",
      "Action": ["s3:ListAllMyBuckets"],
      "Resource": "*"
    },
    {
      "Sid": "Buckets",
      "Effect": "Allow",
      "Action": [
        "s3:ListBucket",
        "s3:GetBucketLocation",
        "s3:ListBucketMultipartUploads",
        "s3:GetBucketCORS",
        "s3:PutBucketCORS"
      ],
      "Resource": ["arn:aws:s3:::my-bucket"]
    },
    {
      "Sid": "Objects",
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject",
        "s3:AbortMultipartUpload",
        "s3:ListMultipartUploadParts"
      ],
      "Resource": ["arn:aws:s3:::my-bucket/*"]
    }
  ]
}
```

- Drop `s3:PutObject` and `s3:DeleteObject` for a read-only connection.
- Drop `s3:PutBucketCORS` if you'll set CORS yourself.
- Add `s3:CreateBucket` and `s3:DeleteBucket` only if you want to manage buckets from Kova.
- Buckets encrypted with SSE-KMS also need `kms:Decrypt` and `kms:GenerateDataKey` on the key.

Kova's own [RBAC rules](/docs/security/rbac-scopes/) decide what each Kova user can do. The IAM policy is the upper limit for everyone on the connection.

## CORS

Apply the rule from Kova's CORS checker, or in the AWS console open the bucket's **Permissions → Cross-origin resource sharing (CORS) → Edit** and paste:

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
    "AllowedOrigins": ["https://kova.example.com"],
    "ExposeHeaders": ["ETag", "Content-Length", "Content-Type", "x-amz-request-id"],
    "MaxAgeSeconds": 3600
  }
]
```

With the AWS CLI, wrap the same array in `{"CORSRules": [...]}` and run `aws s3api put-bucket-cors --bucket my-bucket --cors-configuration file://cors.json`.

## Notes

- **Block Public Access** can stay on. Kova uses presigned URLs and share links, never public object ACLs.
- **Storage classes:** The Inspector shows each object's storage class. Objects in Glacier classes must be restored in AWS before they can be previewed or downloaded.
