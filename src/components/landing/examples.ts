// The request that every part of the landing page shows, and what Noodle prints for it.
export const requestFile = `name: Get user
method: GET
url: $base_url/users/:id
path_params:
  - name: id
    value: $user_id
headers:
  Accept: application/json
  X-Team: core
assert:
  - expression: status
    operator: equals
    value: 200`

const ok = "<b>✓</b>"
export const requestRun = `<i>$</i> noodle request run users/get-user --env dev
${ok} GET users/get-user  <b>200 OK</b>  45ms
  Assertions: 1 passed, 0 failed
    ${ok} status equals`

export const collectionRun = (environment: string) => `<i>$</i> noodle collection run ./api --env ${environment}
${ok} GET auth/session        <b>200 OK</b>
${ok} GET orders/list-orders  <b>200 OK</b>
${ok} GET users/get-user      <b>200 OK</b>
${ok} GET users/list-users    <b>200 OK</b>

<i>Summary: 4 passed, 0 failed</i>`

export const junitReport = `<testsuite name="Noodle collection run" tests="4" failures="0">
  <testcase name="auth/session" time="0.038000"/>
  <testcase name="orders/list-orders" time="0.041000"/>
  <testcase name="users/get-user" time="0.045000"/>
  <testcase name="users/list-users" time="0.036000"/>
</testsuite>`

export const agentChange = `<i>&gt;</i> Check that Get user also returns a role

<b>+</b> users/get-user.yml
<b>+</b>   - expression: body.role
<b>+</b>     operator: isString`

export const environmentFile = `base_url=https://api.example.com
# @secret api_token
api_token=`

export const scripts = {
  before: `const now = noodle.time.now()
noodle.request.headers.set(
  "X-Timestamp", noodle.time.iso(now))`,
  after: `const user = noodle.response.json()
noodle.run.set("user_id", user.id)`,
  data: `noodle collection run ./api users/ \\
  --data users.csv`,
  test: `test("returns a user", () => {
  expect(noodle.response.status)
    .toBe(200)
})`,
}
