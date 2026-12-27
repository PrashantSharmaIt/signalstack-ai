# Database installation

Use a fresh Supabase project. Run schema.sql, functions.sql, views.sql, security.sql in that order. Do not run schema.sql on the existing populated project. No data or credentials included. Security grants implement the agreed backend-only policy, including all six views; existing policy definitions and full ACLs were not exported. Supabase-managed event triggers are excluded. Fresh installation has not been execution-tested. The clustering RPC default is 0.75 and retrieval RPC default is 0.60; workflow-level overrides must be preserved.

