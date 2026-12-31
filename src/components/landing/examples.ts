// One request, "Create order", in every part of the landing page. The commands and what they print come from real runs, shortened.

// Each word stays whole when a command wraps on a phone.
const command = (line: string) => `<i>$</i> ${line.split(" ").map((word) => `<span>${word}</span>`).join(" ")}`
const ok = "<b>✓</b>"

// The hard spaces keep each quantity in one piece when its line wraps on a phone.
export const requestFile = `name: Create order
method: POST
url: $base_url/orders
auth:
  type: bearer
  token: $api_token
body_type: json
body: |-
  {
    "customer_id": 42,
    "items": [
      { "sku": "keyboard-75", "quantity":\u00a01\u00a0},
      { "sku": "desk-mat", "quantity":\u00a02\u00a0}
    ]
  }
assert:
  - expression: status
    operator: equals
    value: 201`

export const requestRun = `${command("noodle request run orders/create-order --collection ./api")}
${ok} POST orders/create-order  <b>201 Created</b>  49ms
  Assertions: 1 passed, 0 failed
    ${ok} status equals`

export const collectionRun = (environment: string, assertions = 1) => `${command(`noodle collection run ./api orders/ --env ${environment}`)}
${ok} POST orders/create-order  <b>201 Created</b>
${ok} GET orders/list-orders    <b>200 OK</b>
${ok} POST orders/refund-order  <b>200 OK</b>

<i>Summary: 3 passed, 0 failed
Assertions: ${assertions} passed, 0 failed</i>`

export const junitReport = `<testsuite name="Noodle collection run" tests="3">
  <testcase name="orders/create-order" time="0.054"/>
  <testcase name="orders/list-orders" time="0.040"/>
  <testcase name="orders/refund-order" time="0.039"/>
</testsuite>`

export const statusDiff = `${command("git diff")}
<i>api/orders/create-order.yml</i>

   - expression: status
     operator: equals
     value: 201
<b>+  - expression: body.status</b>
<b>+    operator: equals</b>
<b>+    value: pending</b>`

export const totalDiff = `<i>api/orders/create-order.yml</i>

     value: pending
<b>+  - expression: body.total</b>
<b>+    operator: isNumber</b>`

export const collectionTree = `api/
├─ .environments/
│  └─ dev.env
├─ orders/
│  ├─ <b>create-order.yml</b>
│  ├─ list-orders.yml
│  └─ refund-order.yml
├─ users/
│  ├─ get-user.yml
│  └─ list-users.yml
└─ settings.yml`

export const environmentFile = `base_url=https://api.example.com
# @secret api_token
api_token=`

export const secretSet = `${command("noodle secret set api_token")} \\
    --env dev --collection ./api
Secret value:
${ok} Stored api_token securely for dev`

export const importCommand = "noodle import ./postman.json --output ./api"
export const importRun = `${command(importCommand)}
${ok} Imported Shop API
  api/shop-api
  Format: postman
  3 requests, 2 folders, 1 environment`

export const newRequestRun = `${command("noodle request run orders/cancel-order --collection ./api")}
${ok} POST orders/cancel-order  <b>200 OK</b>  41ms
  Assertions: 1 passed, 0 failed
    ${ok} status equals`

export const newRequest = `name: Cancel order
method: POST
url: $base_url/orders/:id/cancel
path_params:
  - name: id
    value: "1013"
assert:
  - expression: status
    operator: equals
    value: 200`

export const scripts = {
  before: `const now = noodle.time.now()
noodle.request.headers.set(
  "X-Timestamp", noodle.time.iso(now))`,
  after: `const order = noodle.response.json()
noodle.run.set("order_id", order.id)`,
  test: `test("the order has a total", () => {
  const { total } = noodle.response.json()
  expect(total).toBeGreaterThan(0)
})`,
  data: `noodle collection run ./api orders/ \\
  --data orders.csv`,
}
