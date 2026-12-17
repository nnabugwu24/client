
import { kudaRequest } from "./kuda.js";

function getTransactionRows(result) {
    const data = result.data;

    if (Array.isArray(data)) return data;

    return (
        data?.transactions ||
        data?.items ||
        data?.records ||
        data?.transactionList ||
        []
    );
}

export async function verifyIncomingPayment(
    webhook,
    order
) {
    const transactionReference =
        webhook.transactionReference;

    const date = new Date(
        webhook.transactionDate || Date.now()
    );

    const dateString = date.toISOString().slice(0, 10);

    const result = await kudaRequest(
        "ADMIN_MAIN_ACCOUNT_FILTERED_TRANSACTIONS",
        {
            pageNumber: "1",
            pageSize: "50",
            startDate: dateString,
            endDate: dateString,
            referenceNumber: transactionReference
        }
    );

    const transactions = getTransactionRows(result);

    const transaction = transactions.find((item) => {
        const reference =
            item.referenceNumber ||
            item.transactionReference;

        return String(reference) ===
            String(transactionReference);
    });

    if (!transaction) {
        return false;
    }

    const amount = Number(
        transaction.amount ??
        transaction.transactionAmount
    );

    const accountNumber = String(
        transaction.accountNumber ??
        transaction.recipientAccountNumber ??
        ""
    );

    const type = String(
        transaction.transactionType ??
        transaction.postingType ??
        ""
    ).toLowerCase();

    const narration = String(
        transaction.narration ??
        transaction.narrations ??
        ""
    );

    // const expectedAmountKobo = Math.round(
    // order.totalAmount * 100
    // );
    const expectedAmountKobo = Math.round(
        order.totalAmount * 100
    );

    if (
        Number(webhook.amount) !== expectedAmountKobo ||
        String(webhook.accountNumber) !==
        String(process.env.KUDA_ACCOUNT_NUMBER)
    ) {
        return false;
    }

    return (
        Number.isFinite(amount) &&
        amount === expectedAmountKobo &&
        accountNumber === process.env.KUDA_ACCOUNT_NUMBER &&
        type.includes("credit") &&
        narration.includes(
            order.payment.paymentReference
        )
    );
     
    

}