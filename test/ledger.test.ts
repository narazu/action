import { fakeLedgerLayer } from "./helpers/ledger.ts";
import { ledgerContract } from "./helpers/ledger-contract.ts";
import { fakeLinearLedgerLayer } from "./helpers/linear.ts";

ledgerContract("The fake ledger", fakeLedgerLayer);

// Against a fake Linear workspace, behind the real Linear client's
// interface. There's no Linear workspace for tests yet (TESTING.md).
ledgerContract("The Linear ledger", fakeLinearLedgerLayer);
