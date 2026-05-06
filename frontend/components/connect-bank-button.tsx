"use client";

import { useEffect, useState, useCallback } from "react";
import { usePlaidLink } from "react-plaid-link";

export default function ConnectBankButton() {
  const [linkToken, setLinkToken] = useState<string | null>(null);

  useEffect(() => {
    const createLinkToken = async () => {
      try {
        const res = await fetch("http://127.0.0.1:8000/plaid/create-link-token", {
          method: "POST",
        });
        if (!res.ok) {
          console.error("Failed to create Plaid link token:", await res.text());
          return;
        }
        const data = await res.json();
        setLinkToken(data.link_token);
      } catch (err) {
        console.error("Error creating Plaid link token:", err);
      }
    };

    createLinkToken();
  }, []);

  const onSuccess = useCallback(async (public_token: string) => {
    try {
      const res = await fetch("http://127.0.0.1:8000/plaid/connect-and-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ public_token, user_id: 1 }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        alert(`Failed to sync bank account: ${errorText}`);
        return;
      }

      const data = await res.json();
      console.log("Connect and sync result:", data);
      alert(`Bank connected! ${data.stored_transactions} transactions synced, ${data.subscriptions_detected} subscriptions detected.`);

      const firstAccountId = data.linked_accounts?.[0]?.id;
      if (firstAccountId) {
        window.location.href = `/?bank_account_id=${firstAccountId}`;
      } else {
        window.location.reload();
      }
    } catch (err) {
      alert("An error occurred while connecting your bank. Please try again.");
      console.error("Connect and sync error:", err);
    }
  }, []);

  const { open, ready } = usePlaidLink({
    token: linkToken!,
    onSuccess,
  });

  return (
    <button
      onClick={() => open()}
      disabled={!ready || !linkToken}
      className="rounded-xl bg-slate-900 px-4 py-2 text-white"
    >
      Connect Bank
    </button>
  );
}