/**
 * Program IDL in camelCase format in order to be used in JS/TS.
 *
 * Note that this is only a type helper and is not the actual IDL. The original
 * IDL can be found at `target/idl/cvct_payroll.json`.
 */
export type CvctPayroll = {
  "address": "Sd92uPUtbHdnoRFmi6xCEsLVh4Yg3KYcNbGXeSJVL5R",
  "metadata": {
    "name": "cvctPayroll",
    "version": "0.1.0",
    "spec": "0.1.0",
    "description": "Created with Inco & Anchor"
  },
  "instructions": [
    {
      "name": "addPayrollMember",
      "docs": [
        "Add a member to payroll with client-encrypted rate",
        "Rate must be encrypted client-side using @inco/solana-sdk encryption"
      ],
      "discriminator": [
        235,
        255,
        167,
        72,
        111,
        220,
        108,
        241
      ],
      "accounts": [
        {
          "name": "org"
        },
        {
          "name": "payroll"
        },
        {
          "name": "payrollMemberState",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  112,
                  97,
                  121,
                  114,
                  111,
                  108,
                  108,
                  95,
                  109,
                  101,
                  109,
                  98,
                  101,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "payroll"
              },
              {
                "kind": "account",
                "path": "recipient"
              }
            ]
          }
        },
        {
          "name": "recipient"
        },
        {
          "name": "recipientCvctAccount"
        },
        {
          "name": "admin",
          "writable": true,
          "signer": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        },
        {
          "name": "incoLightningProgram",
          "address": "5sjEbPiqgZrYwR31ahR6Uk9wf5awoX61YGg7jExQSwaj"
        }
      ],
      "args": [
        {
          "name": "rateCiphertext",
          "type": "bytes"
        }
      ]
    },
    {
      "name": "burnAndWithdraw",
      "docs": [
        "Burn encrypted CVCT and withdraw backing tokens",
        "remaining_accounts: [allowance_account, owner_address] for granting balance access"
      ],
      "discriminator": [
        216,
        117,
        35,
        35,
        239,
        192,
        140,
        79
      ],
      "accounts": [
        {
          "name": "cvctMint",
          "writable": true
        },
        {
          "name": "vault",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  118,
                  97,
                  117,
                  108,
                  116
                ]
              },
              {
                "kind": "account",
                "path": "cvctMint"
              }
            ]
          }
        },
        {
          "name": "cvctAccount",
          "writable": true
        },
        {
          "name": "user",
          "docs": [
            "SECURITY: Only CVCT mint authority can burn and withdraw to prevent",
            "unauthorized drainage of SPL tokens from vault"
          ],
          "writable": true,
          "signer": true
        },
        {
          "name": "userTokenAccount",
          "writable": true
        },
        {
          "name": "vaultTokenAccount",
          "writable": true
        },
        {
          "name": "tokenProgram",
          "address": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        },
        {
          "name": "incoLightningProgram",
          "address": "5sjEbPiqgZrYwR31ahR6Uk9wf5awoX61YGg7jExQSwaj"
        }
      ],
      "args": [
        {
          "name": "amount",
          "type": "u64"
        }
      ]
    },
    {
      "name": "closePayroll",
      "discriminator": [
        172,
        185,
        165,
        227,
        174,
        119,
        187,
        113
      ],
      "accounts": [
        {
          "name": "org"
        },
        {
          "name": "payroll",
          "writable": true
        },
        {
          "name": "admin",
          "writable": true,
          "signer": true
        }
      ],
      "args": []
    },
    {
      "name": "createPayroll",
      "discriminator": [
        40,
        230,
        68,
        228,
        73,
        190,
        205,
        53
      ],
      "accounts": [
        {
          "name": "org"
        },
        {
          "name": "payroll",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  112,
                  97,
                  121,
                  114,
                  111,
                  108,
                  108
                ]
              },
              {
                "kind": "account",
                "path": "org"
              },
              {
                "kind": "account",
                "path": "admin"
              }
            ]
          }
        },
        {
          "name": "admin",
          "writable": true,
          "signer": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "interval",
          "type": "i64"
        }
      ]
    },
    {
      "name": "depositAndMint",
      "docs": [
        "Deposit backing tokens and mint encrypted CVCT",
        "remaining_accounts: [allowance_account, owner_address] for granting balance access"
      ],
      "discriminator": [
        97,
        126,
        119,
        210,
        67,
        186,
        64,
        23
      ],
      "accounts": [
        {
          "name": "cvctMint",
          "writable": true
        },
        {
          "name": "vault",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  118,
                  97,
                  117,
                  108,
                  116
                ]
              },
              {
                "kind": "account",
                "path": "cvctMint"
              }
            ]
          }
        },
        {
          "name": "cvctAccount",
          "writable": true
        },
        {
          "name": "user",
          "writable": true,
          "signer": true
        },
        {
          "name": "userTokenAccount",
          "writable": true
        },
        {
          "name": "vaultTokenAccount",
          "writable": true
        },
        {
          "name": "tokenProgram",
          "address": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        },
        {
          "name": "incoLightningProgram",
          "address": "5sjEbPiqgZrYwR31ahR6Uk9wf5awoX61YGg7jExQSwaj"
        }
      ],
      "args": [
        {
          "name": "amount",
          "type": "u64"
        }
      ]
    },
    {
      "name": "initOrg",
      "discriminator": [
        159,
        225,
        34,
        170,
        187,
        34,
        218,
        4
      ],
      "accounts": [
        {
          "name": "org",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  111,
                  114,
                  103
                ]
              },
              {
                "kind": "account",
                "path": "authority"
              }
            ]
          }
        },
        {
          "name": "cvctMint"
        },
        {
          "name": "treasury",
          "docs": [
            "The admin's CvctAccount that will serve as the org treasury"
          ]
        },
        {
          "name": "authority",
          "writable": true,
          "signer": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    },
    {
      "name": "initializeCvctAccount",
      "docs": [
        "Initialize a CVCT account with encrypted zero balance",
        "remaining_accounts: [allowance_account, owner_address] for granting balance access"
      ],
      "discriminator": [
        98,
        239,
        207,
        132,
        242,
        183,
        171,
        176
      ],
      "accounts": [
        {
          "name": "cvctAccount",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  118,
                  99,
                  116,
                  95,
                  97,
                  99,
                  99,
                  111,
                  117,
                  110,
                  116
                ]
              },
              {
                "kind": "account",
                "path": "cvctMint"
              },
              {
                "kind": "account",
                "path": "owner"
              }
            ]
          }
        },
        {
          "name": "cvctMint"
        },
        {
          "name": "owner",
          "writable": true,
          "signer": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        },
        {
          "name": "incoLightningProgram",
          "address": "5sjEbPiqgZrYwR31ahR6Uk9wf5awoX61YGg7jExQSwaj"
        }
      ],
      "args": []
    },
    {
      "name": "initializeCvctMint",
      "discriminator": [
        220,
        19,
        202,
        15,
        55,
        235,
        253,
        207
      ],
      "accounts": [
        {
          "name": "cvctMint",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  118,
                  99,
                  116,
                  95,
                  109,
                  105,
                  110,
                  116
                ]
              },
              {
                "kind": "account",
                "path": "authority"
              }
            ]
          }
        },
        {
          "name": "vault",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  118,
                  97,
                  117,
                  108,
                  116
                ]
              },
              {
                "kind": "account",
                "path": "cvctMint"
              }
            ]
          }
        },
        {
          "name": "backingMint"
        },
        {
          "name": "vaultTokenAccount",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "account",
                "path": "vault"
              },
              {
                "kind": "const",
                "value": [
                  6,
                  221,
                  246,
                  225,
                  215,
                  101,
                  161,
                  147,
                  217,
                  203,
                  225,
                  70,
                  206,
                  235,
                  121,
                  172,
                  28,
                  180,
                  133,
                  237,
                  95,
                  91,
                  55,
                  145,
                  58,
                  140,
                  245,
                  133,
                  126,
                  255,
                  0,
                  169
                ]
              },
              {
                "kind": "account",
                "path": "backingMint"
              }
            ],
            "program": {
              "kind": "const",
              "value": [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89
              ]
            }
          }
        },
        {
          "name": "authority",
          "writable": true,
          "signer": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        },
        {
          "name": "tokenProgram",
          "address": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
        },
        {
          "name": "associatedTokenProgram",
          "address": "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL"
        },
        {
          "name": "incoLightningProgram",
          "address": "5sjEbPiqgZrYwR31ahR6Uk9wf5awoX61YGg7jExQSwaj"
        }
      ],
      "args": []
    },
    {
      "name": "pausePayroll",
      "discriminator": [
        77,
        167,
        122,
        250,
        144,
        199,
        60,
        243
      ],
      "accounts": [
        {
          "name": "org"
        },
        {
          "name": "payroll",
          "writable": true
        },
        {
          "name": "admin",
          "signer": true
        }
      ],
      "args": []
    },
    {
      "name": "resumePayroll",
      "discriminator": [
        66,
        189,
        169,
        90,
        216,
        243,
        136,
        57
      ],
      "accounts": [
        {
          "name": "org"
        },
        {
          "name": "payroll",
          "writable": true
        },
        {
          "name": "admin",
          "signer": true
        }
      ],
      "args": []
    },
    {
      "name": "runPayrollForMember",
      "docs": [
        "Run payroll for a member using encrypted operations",
        "Only the org authority or designated operator can call this",
        "remaining_accounts:",
        "[0] treasury_allowance_account (mut)",
        "[1] treasury_owner_address (readonly)",
        "[2] member_allowance_account (mut)",
        "[3] member_owner_address (readonly)"
      ],
      "discriminator": [
        94,
        107,
        33,
        184,
        11,
        98,
        26,
        216
      ],
      "accounts": [
        {
          "name": "org"
        },
        {
          "name": "payroll"
        },
        {
          "name": "payrollMemberState",
          "writable": true
        },
        {
          "name": "orgTreasury",
          "writable": true
        },
        {
          "name": "memberCvctAccount",
          "writable": true
        },
        {
          "name": "payer",
          "writable": true,
          "signer": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        },
        {
          "name": "incoLightningProgram",
          "address": "5sjEbPiqgZrYwR31ahR6Uk9wf5awoX61YGg7jExQSwaj"
        }
      ],
      "args": []
    },
    {
      "name": "setOperator",
      "docs": [
        "Set or clear the designated operator who can run payroll",
        "Pass None to remove the operator"
      ],
      "discriminator": [
        238,
        153,
        101,
        169,
        243,
        131,
        36,
        1
      ],
      "accounts": [
        {
          "name": "org",
          "writable": true
        },
        {
          "name": "authority",
          "signer": true
        }
      ],
      "args": [
        {
          "name": "operator",
          "type": {
            "option": "pubkey"
          }
        }
      ]
    },
    {
      "name": "transferCvct",
      "docs": [
        "Transfer encrypted CVCT between accounts",
        "remaining_accounts:",
        "[0] source_allowance_account (mut)",
        "[1] source_owner_address (readonly)",
        "[2] dest_allowance_account (mut)",
        "[3] dest_owner_address (readonly)"
      ],
      "discriminator": [
        122,
        150,
        151,
        58,
        121,
        135,
        93,
        194
      ],
      "accounts": [
        {
          "name": "cvctMint"
        },
        {
          "name": "fromCvctAccount",
          "writable": true
        },
        {
          "name": "toCvctAccount",
          "writable": true
        },
        {
          "name": "from",
          "writable": true,
          "signer": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        },
        {
          "name": "incoLightningProgram",
          "address": "5sjEbPiqgZrYwR31ahR6Uk9wf5awoX61YGg7jExQSwaj"
        }
      ],
      "args": [
        {
          "name": "ciphertext",
          "type": "bytes"
        }
      ]
    },
    {
      "name": "updatePayrollMember",
      "docs": [
        "Update payroll member with client-encrypted rate",
        "Rate must be encrypted client-side using @inco/solana-sdk encryption"
      ],
      "discriminator": [
        86,
        209,
        22,
        121,
        230,
        213,
        201,
        8
      ],
      "accounts": [
        {
          "name": "org"
        },
        {
          "name": "payroll"
        },
        {
          "name": "payrollMemberState",
          "writable": true
        },
        {
          "name": "admin",
          "writable": true,
          "signer": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        },
        {
          "name": "incoLightningProgram",
          "address": "5sjEbPiqgZrYwR31ahR6Uk9wf5awoX61YGg7jExQSwaj"
        }
      ],
      "args": [
        {
          "name": "newRateCiphertext",
          "type": "bytes"
        },
        {
          "name": "active",
          "type": "bool"
        }
      ]
    }
  ],
  "accounts": [
    {
      "name": "cvctAccount",
      "discriminator": [
        212,
        185,
        95,
        56,
        223,
        80,
        175,
        12
      ]
    },
    {
      "name": "cvctMint",
      "discriminator": [
        247,
        130,
        112,
        191,
        4,
        201,
        28,
        190
      ]
    },
    {
      "name": "organization",
      "discriminator": [
        145,
        38,
        152,
        251,
        91,
        57,
        118,
        160
      ]
    },
    {
      "name": "payroll",
      "discriminator": [
        194,
        86,
        146,
        159,
        169,
        29,
        234,
        51
      ]
    },
    {
      "name": "payrollMember",
      "discriminator": [
        88,
        90,
        48,
        99,
        158,
        29,
        50,
        190
      ]
    },
    {
      "name": "vault",
      "discriminator": [
        211,
        8,
        232,
        43,
        2,
        152,
        117,
        119
      ]
    }
  ],
  "errors": [
    {
      "code": 6000,
      "name": "insufficientFunds",
      "msg": "Insufficient funds for operation"
    },
    {
      "code": 6001,
      "name": "invariantViolation",
      "msg": "Invariant violation detected"
    },
    {
      "code": 6002,
      "name": "invalidVault",
      "msg": "Invalid vault"
    },
    {
      "code": 6003,
      "name": "unauthorized",
      "msg": "Unauthorized operation"
    },
    {
      "code": 6004,
      "name": "zeroAmount",
      "msg": "Amount must be greater than zero"
    },
    {
      "code": 6005,
      "name": "memberNotActive",
      "msg": "Payroll member is not active"
    },
    {
      "code": 6006,
      "name": "payrollNotActive",
      "msg": "Payroll is not active"
    },
    {
      "code": 6007,
      "name": "payrollNotDue",
      "msg": "Payroll payment not due yet"
    },
    {
      "code": 6008,
      "name": "mustPauseFirst",
      "msg": "Payroll must be paused first"
    },
    {
      "code": 6009,
      "name": "invalidAllowanceAccounts",
      "msg": "Invalid allowance accounts provided"
    }
  ],
  "types": [
    {
      "name": "cvctAccount",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "owner",
            "type": "pubkey"
          },
          {
            "name": "cvctMint",
            "type": "pubkey"
          },
          {
            "name": "balance",
            "type": {
              "defined": {
                "name": "euint128"
              }
            }
          }
        ]
      }
    },
    {
      "name": "cvctMint",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "pubkey"
          },
          {
            "name": "backingMint",
            "type": "pubkey"
          },
          {
            "name": "totalSupply",
            "type": {
              "defined": {
                "name": "euint128"
              }
            }
          },
          {
            "name": "decimals",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "euint128",
      "type": {
        "kind": "struct",
        "fields": [
          "u128"
        ]
      }
    },
    {
      "name": "organization",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "pubkey"
          },
          {
            "name": "cvctMint",
            "type": "pubkey"
          },
          {
            "name": "treasury",
            "type": "pubkey"
          },
          {
            "name": "operator",
            "type": {
              "option": "pubkey"
            }
          }
        ]
      }
    },
    {
      "name": "payroll",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "org",
            "type": "pubkey"
          },
          {
            "name": "interval",
            "type": "i64"
          },
          {
            "name": "active",
            "type": "bool"
          }
        ]
      }
    },
    {
      "name": "payrollMember",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "payroll",
            "type": "pubkey"
          },
          {
            "name": "cvctWallet",
            "type": "pubkey"
          },
          {
            "name": "rate",
            "type": {
              "defined": {
                "name": "euint128"
              }
            }
          },
          {
            "name": "lastPaid",
            "type": "i64"
          },
          {
            "name": "active",
            "type": "bool"
          }
        ]
      }
    },
    {
      "name": "vault",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "cvctMint",
            "type": "pubkey"
          },
          {
            "name": "backingMint",
            "type": "pubkey"
          },
          {
            "name": "backingTokenAccount",
            "type": "pubkey"
          },
          {
            "name": "totalLocked",
            "type": {
              "defined": {
                "name": "euint128"
              }
            }
          }
        ]
      }
    }
  ]
};
