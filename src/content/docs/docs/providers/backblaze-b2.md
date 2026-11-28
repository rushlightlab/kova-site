---
title: Backblaze B2
description: Connect Kova to Backblaze B2 through its S3-compatible API with an application key and CORS rule.
---

| Field                 | Value                                                                                |
| :-------------------- | :----------------------------------------------------------------------------------- |
| Preset                | **Backblaze B2**                                                                     |
| Endpoint URL          | `https://s3.<region>.backblazeb2.com`, e.g. `https://s3.us-west-004.backblazeb2.com` |
| Region                | The region part of the endpoint, e.g. `us-west-004`                                  |
| Use path-style URLs   | Off                                                                                  |
| Access key and secret | **keyID** and **applicationKey** from an application key (below)                     |

The bucket's endpoint is shown on the **Buckets** page in the Backblaze web app. All buckets on one connection must share that region.

## Application key

Open **Application Keys → Add a New Application Key**:

- **Allow access to Bucket(s):** pick one bucket for a tightly scoped key, or **All** to browse every bucket.
- **Type of Access:** **Read and Write**, or **Read Only** for a browse-only connection.

Paste the **keyID** as the Access Key ID and the **applicationKey** as the Secret Access Key. Backblaze shows the application key only once.

The **Master Application Key** doesn't work with B2's S3-compatible API. Always create a separate application key.

A key limited to one bucket may not be able to list buckets. If **Test & detect buckets** finds none, add the bucket name under **Specific buckets**. Creating buckets from Kova needs an all-buckets key.

## CORS

The CORS settings in the Backblaze web app only allow downloads, so set the rule through the S3 API instead:

- apply it with Kova's CORS checker (the key needs permission to change bucket settings), or
- use the AWS CLI against the B2 endpoint:

```bash
aws s3api put-bucket-cors \
  --endpoint-url https://s3.us-west-004.backblazeb2.com \
  --bucket my-bucket \
  --cors-configuration file://cors.json
```

```json title="cors.json"
{
  "CORSRules": [
    {
      "AllowedHeaders": ["*"],
      "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
      "AllowedOrigins": ["https://kova.example.com"],
      "ExposeHeaders": ["ETag", "Content-Length", "Content-Type", "x-amz-request-id"],
      "MaxAgeSeconds": 3600
    }
  ]
}
```

Otherwise turn on **Transfer files through Kova** for the connection.

## Notes

- **Checksums:** B2 rejects some checksum headers newer AWS SDKs send by default. Kova only sends checksums when required, so uploads work without extra setup.
- **File versions:** New B2 buckets keep every version of a file. Deleting or replacing a file in Kova hides the old version but doesn't free the space. Set the bucket's **Lifecycle Settings** to keep only the last version if you don't need history.
