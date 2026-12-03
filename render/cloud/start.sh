#!/bin/bash
# Start one shard on job-serviceroad-render. Prints the execution name.
# render/cloud/start.sh <run> <script> <shot> <pass> <first> <last> <res> <samples> <end> [portrait 0|1] [bundle] [framelist]
set -e
RUN=$1 SCRIPT=$2 SHOT=$3 PASS=$4 FIRST=$5 LAST=$6 RES=$7 SAMPLES=$8 END=$9 PORTRAIT=${10:-0} BUNDLE=${11:-bundle-v9.tar.gz} FRAMELIST=${12:-}
ID=/subscriptions/<SUBSCRIPTION_ID>/resourceGroups/<resource-group>/providers/Microsoft.App/jobs/job-serviceroad-render
IMG=$(az containerapp job show --ids $ID --query "properties.template.containers[0].image" -o tsv)
BODY=$(python3 -I -c "
import json,sys
a=sys.argv[1:]
keys=['RUN','SCRIPT','SHOT','PASS','FIRST','LAST','RES','SAMPLES','END','PORTRAIT','BUNDLE','FRAMELIST']
env=[{'name':'SAS','secretRef':'sas'}]+[{'name':k,'value':v} for k,v in zip(keys,a[1:])]
print(json.dumps({'containers':[{'name':'job-serviceroad-render','image':a[0],'env':env,'resources':{'cpu':8,'memory':'56Gi'}}]}))
" "$IMG" "$RUN" "$SCRIPT" "$SHOT" "$PASS" "$FIRST" "$LAST" "$RES" "$SAMPLES" "$END" "$PORTRAIT" "$BUNDLE" "$FRAMELIST")
az rest --method post --url "https://management.azure.com$ID/start?api-version=2024-03-01" --body "$BODY" --query name -o tsv
