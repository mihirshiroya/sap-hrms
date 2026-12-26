export function meets({joined,offers,approved,due,duplicates}) {
  return offers>0 && due>0 && joined/offers>=.95 && approved/due>=.98 &&
    joined<=offers && approved<=due && duplicates===0
}
