window.reportData={
  "date": "2026-12-28",
  "axe": "4.14.1",
  "tests": [
    [
      "menu",
      "Product image descriptions",
      "Inspect the coffee bag image for alternative text."
    ],
    [
      "menu",
      "Keyboard add",
      "Tab to the croissant and press Enter."
    ],
    [
      "menu",
      "Distinct button names",
      "Compare the accessible names of the first two Add buttons."
    ],
    [
      "checkout",
      "Visible checkout labels",
      "Check the payment and postal fields."
    ],
    [
      "checkout",
      "10% discount",
      "Add one latte and apply MAPLE10. Expect $4.72 after rounding the discount."
    ],
    [
      "checkout",
      "Offline recovery",
      "Edit the pickup name, simulate offline and place the order. Check that your name remains."
    ],
    [
      "checkout",
      "Single submission",
      "Double-click Place order with an item in the bag. Expect one order."
    ],
    [
      "orders",
      "Delete confirmation",
      "Delete order 1003 and check for a confirmation prompt."
    ],
    [
      "orders",
      "Stable action IDs",
      "Check Refund, Cancel and Delete for test IDs."
    ],
    [
      "documents",
      "Reject wrong file types",
      "Try uploading a TXT purchase order."
    ],
    [
      "documents",
      "Readable publish button",
      "Check Publish price list for contrast."
    ],
    [
      "orders",
      "Decline refund",
      "Select Refund, then No. Check that the status stays unchanged."
    ]
  ],
  "runs": [
    {
      "checks": [
        false,
        false,
        false,
        false,
        false,
        false,
        false,
        false,
        false,
        false,
        false,
        true
      ],
      "issues": [
        "index · image-alt",
        "menu · image-alt",
        "documents · color-contrast",
        "documents · label",
        "checkout · select-name"
      ]
    },
    {
      "checks": [
        true,
        true,
        true,
        true,
        true,
        true,
        true,
        true,
        true,
        true,
        true,
        true
      ],
      "issues": []
    }
  ]
};