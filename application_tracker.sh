#!/bin/bash




#s3
echo "This is for S3 bucket"
aws s3 ls

#ec2
echo "This is for Ec2 instance"
aws ec2 describe-instances \
  --instance-ids i-0afc954047d2ad284 \
  --query "Reservations[].Instances[].Tags" \
  --output table \
  --region us-east-1


