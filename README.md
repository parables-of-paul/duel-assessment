# DUEL TECHNICAL ASSESSMENT

# Initial Thoughts
What a challenge! Upon initially opening the document my first thought was "This is a lot to build!" But with the exercise being time boxed in nature, it became apparent part of the task wasn't building everything, but knowing what should be built, and what would need to be left untouched. With that in mind I began whiteboarding. (For a crude photos of my messy home whiteboard see the notebooks directory).

I started by writing down the challenge in its entirety and sorting by dependencies.

Data visualization, insights, exploration and analytics... These are all impossible or at least incredibly limited in their application with dirty data.

So I moved onto cleaning the data - Data Processing & Engineering, building the ETL pipeline. Of course this task in itself, to be useful with 10k records, required a think about system design first.

So again I moved on, this time to system design. What system would I like to build for this task, and what system will I have time to build? Well I chose to start with everything, and the draw some expectations from there. I split the system into two halves, the ETL service, and the User Data App. The expectations I was ambitious with, and definitely had some blind spots as far as the sheer volume of data that required processing. Ultimately wanted to deliver a solid MVP of "Put dirty data into an SFTP -> Basic queries and data health available in a UI". I'm disappointed to say I didn't quite manage that...


# ETL Service

The ETL Service is included in ETL_Service directory. It's split between infrastructure, and lambda_code to run on the lambdas.

The infrastructure and system I'd initially proposed breaks down as so:

Step 1 - Ingress Data, verify is JSON

AWS Transfer Family SFTP -> S3 Bucket (Dirty Data Ingress Point) -> AWS EventBus (Being fed by S3 Object Create events) -> AWS SQS Parsing Queue -> ParsingLambda.js

The outcome of this Lambda is either valid JSON or not. IF it is valid JSON, it gets passed to AWS SQS Transform Queue. If it's NOT, it gets passed to AWS SQS Dump Queue.

Step 2a (Valid JSON) - Validate JSON Data against a type schema, provide email, social handle & UUID validation for relevant fields, where type coercion is not feasible or data is missing, or vital data is incorrectly formatted (ie. user_id, social handles, program_ids and task_ids) pass it onto the either the AWS SQS UploadClean Queue (Data is perfect), the AWS SQS UploadDirty Queue (Data was not completely perfect, but could still be useable) or possibly even the AWS SQS Dump Queue.

Step 2b (Invalid JSON) - Upload the record to the Mongo DB Collection title "Dump" This is a dumping ground for any data beyond salvaging.

Step 3a (Data is passed into uploadClean queue, or uploadDirty queue) - Upload the record to one of two collections, one is uploadClean, for our clean and validated data that passes all checks, the other is uploadDirty, this data could be potentially useful? I'm not entirely sure to be honest, but at the very least it gives us a RAG system for our data health.

Step 3b (Data missed vital properties) - This data will likely be unusable, but with some human intervention perhaps? It'll also provide the red in our RAG system for data health.

# The User Data App

A really simple CRUD application with a fairly minimal UI. The main functionalities I wanted to include were - a dashboard providing data from the top 5 ambassadors, data health stats as a % of all the data in the system, the ability to query user details by user_id, or social handle, or email, and the ability to upload to the SFTP with new data.

The User Data App would be comprised of a simple React Frontend that would make calls to an AWS API Gateway to query/return data from the Mongo DB and send data to the SFTP.

# Where compromises were made

I regret I didn't have time to build the SFTP portion of the application, at all. And instead opted for uploading the 10,000 files to S3 manually via the console just to see if the system would run at scale. I also didn't have time to build out the UI Dashboard for the top 5 ambassadors. My MVP was quickly becoming more M than VP... There's a whole host of shortcuts taken throughout the development that in hindsight, I shouldn't have taken. There's zero network security and the endpoints are all hard coded. Terrible choice.

# With more time

I'd build out the SFTP of course, address the crippling lack of network security, likely by setting up a VPC with a private subnet to hold all the lambdas, a NAT Gateway with an elastic IP to a public subnet and Internet Gateway, and then lock the MongoDB Atlas down to just accept network requests from the elastic IP. I also would have liked to implement a quick custom authorizer for the API Gateway, just to make sure those endpoints weren't unneccessarily exposed, as well as removing them from the actual UI code and including them as env variables. To be frank, there's so much more to be done on this project I feel like I'm submitting something half finished, alas is the curse of a time-boxed MVP.

I'd also like to address the deployment process, at the minute using Terraform CLI to deploy the infrastructure for the ETL service I'm happy with, but would obviously be better migrating into a managed CI/CD pipeline with repo access (Github, Github Actions, or Buddy, or similar). However the deployment of the UI I'm very annoyed at myself with (npm run build, zip it, upload to Amplify manually. Disgusting I know).

# Final Takeaway

- It's a great task, and honestly I think my desire to deliver something tangible really impacted my decision making, I'll probably debate whether I've made the right compromises for days to come.

# TL;DR Running instructions:

- For the ETL service You can clone the repo, run the following
- terraform init
- terraform plan
- terraform apply

You'll need your own AWS account and access credentials of course (I've very deliberately left those out of the repo).

- For the User_data_app, you'll have cloned the repo by this point, so you can run the following:

- cd into user_data_app
- run npm run build 

Of course there's already a build directory there, with a working local version if you open the index.html. (Or you can zip it and deploy it to Amplify in a jiffy like I did).

# The Final deliverable

- https://main.d2pjagrx0jn9qv.amplifyapp.com/

You can view the UI here ^