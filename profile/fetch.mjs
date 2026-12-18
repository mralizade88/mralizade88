import fs from 'node:fs'
const token=process.env.GITHUB_TOKEN
if(!token){console.log('No GITHUB_TOKEN. Keeping local data or using labeled samples.');process.exit(0)}
const {username}=JSON.parse(fs.readFileSync('profile/config.json'))
const query=`query($login:String!,$after:String){user(login:$login){
 followers{totalCount}
 contributionsCollection{totalCommitContributions totalPullRequestContributions totalIssueContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel}}}}
 repositories(first:50,after:$after,privacy:PUBLIC,ownerAffiliations:OWNER){totalCount pageInfo{hasNextPage endCursor} nodes{id isFork stargazerCount languages(first:100){edges{size node{name}} pageInfo{hasNextPage endCursor}}}}
}}`
async function request(query,variables){
 const r=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify({query,variables})})
 const {data,errors}=await r.json();if(!r.ok||errors)throw Error(JSON.stringify(errors)||r.statusText);return data
}
let after=null, result
const sizes=new Map()
do{
 const {user}=await request(query,{login:username,after})
 const {repositories:r,contributionsCollection:c}=user
 result??={username,followers:user.followers.totalCount,commits:c.totalCommitContributions,prs:c.totalPullRequestContributions,issues:c.totalIssueContributions,stars:0,repos:r.totalCount,calendar:c.contributionCalendar}
 for(const repo of r.nodes){
  result.stars+=repo.stargazerCount
  if(repo.isFork)continue
  let page=repo.languages
  while(page){for(const {node,size} of page.edges)sizes.set(node.name,(sizes.get(node.name)||0)+size)
   if(!page.pageInfo.hasNextPage)break
   page=(await request(`query($id:ID!,$cursor:String!){node(id:$id){... on Repository{languages(first:100,after:$cursor){edges{size node{name}} pageInfo{hasNextPage endCursor}}}}}`,{id:repo.id,cursor:page.pageInfo.endCursor})).node.languages
  }
 }
 after=r.pageInfo.hasNextPage?r.pageInfo.endCursor:null
}while(after)
result.languages=Object.fromEntries(sizes)
fs.mkdirSync('profile/data',{recursive:true});fs.writeFileSync('profile/data/github.json',JSON.stringify(result))
