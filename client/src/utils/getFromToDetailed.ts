type Resolution =
  | "1min"
  | "5min"
  | "15min"
  | "30min"
  | "60min"
  | "daily"
  | "weekly"
  | "monthly"
  | "D"
  | "W"
  | "M";

interface FromTo {
  from: string;
  to: string;
}

export function getFromToDetailed(
  resolution: Resolution,
  lookbackUnits?: number,
  toDate?: Date
): FromTo {
  const now = toDate || new Date();
  console.log("now", now);

  let from: Date;

  if (lookbackUnits !== undefined) {
    from = new Date(now.getTime());

    switch (resolution) {
      case "1min":
      case "5min":
      case "15min":
      case "30min":
      case "60min":
        from.setMinutes(from.getMinutes() - lookbackUnits);
        break;
      case "daily":
      case "D":
        from.setDate(from.getDate() - lookbackUnits);
        break;
      case "weekly":
      case "W":
        from.setDate(from.getDate() - lookbackUnits * 7);
        break;
      case "monthly":
      case "M":
        from.setMonth(from.getMonth() - lookbackUnits);
        break;
    }
  } else {
    // חישוב חכם לפי resolution אם לא נמסר lookback
    from = new Date(now.getTime());
    switch (resolution) {
      case "1min":
        from.setMinutes(from.getMinutes() - 5);
        break;
      case "5min":
        from.setHours(from.getHours() - 1);
        break;
      case "15min":
        from.setHours(from.getHours() - 4);
        break;
      case "30min":
      case "60min":
        from.setHours(from.getHours() - 6);
        break;
      case "daily":
      case "D":
        from.setDate(from.getDate() - 1);
        break;
      case "weekly":
      case "W":
        from.setDate(from.getDate() - 7);
        break;
      case "monthly":
      case "M":
        from.setMonth(from.getMonth() - 1);
        break;
    }
  }

  // פונקציה לפורמט תאריך עם שעות ודקות
  const formatDateTime = (date: Date) => {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    const hh = String(date.getHours()).padStart(2, "0");
    const min = String(date.getMinutes()).padStart(2, "0");
    const ss = String(date.getSeconds()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
  };

  return { from: formatDateTime(from), to: formatDateTime(now) };
}

// export function getFromToDetailed(
//   resolution: Resolution,
//   lookbackUnits?: number,
//   toDate?: Date
// ): { from: number; to: number } {
//   const now = toDate || new Date();
//   let from = new Date(now.getTime());

//   if (lookbackUnits !== undefined) {
//     switch (resolution) {
//       case "1min":
//       case "5min":
//       case "15min":
//       case "30min":
//       case "60min":
//         from.setMinutes(from.getMinutes() - lookbackUnits);
//         break;
//       case "daily":
//       case "D":
//         from.setDate(from.getDate() - lookbackUnits);
//         break;
//       case "weekly":
//       case "W":
//         from.setDate(from.getDate() - lookbackUnits * 7);
//         break;
//       case "monthly":
//       case "M":
//         from.setMonth(from.getMonth() - lookbackUnits);
//         break;
//     }
//   } else {
//     switch (resolution) {
//       case "1min": from.setMinutes(from.getMinutes() - 5); break;
//       case "5min": from.setHours(from.getHours() - 1); break;
//       case "15min": from.setHours(from.getHours() - 4); break;
//       case "30min":
//       case "60min": from.setHours(from.getHours() - 6); break;
//       case "daily": from.setDate(from.getDate() - 1); break;
//       case "weekly": from.setDate(from.getDate() - 7); break;
//       case "monthly": from.setMonth(from.getMonth() - 1); break;
//     }
//   }

//   return {
//     from: Math.floor(from.getTime() / 1000),
//     to: Math.floor(now.getTime() / 1000),
//   };
// }
