import * as XLSX from "xlsx";
import { listBets } from "@/lib/bets";

export async function GET() {
  const bets = await listBets();

  const rows = bets.map((bet) => ({
    Name: bet.name,
    Pick: bet.pick,
    Score: bet.score || "",
    Stake: bet.stake,
    "Logged At": new Date(bet.createdAt).toLocaleString(),
  }));

  const sheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Bets");

  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

  return new Response(buffer, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition":
        'attachment; filename="egypt-argentina-bets.xlsx"',
    },
  });
}
