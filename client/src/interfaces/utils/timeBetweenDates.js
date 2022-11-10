export default function timeBetweenDates(d1, d2) {
  let msDiff = d2.getTime() - d1.getTime();
  let sDiff = Math.floor(msDiff / 1000);

  if (sDiff / 60 < 1) {
    return Math.floor(sDiff) + "s";
  } else if (sDiff / (60 * 60) < 1) {
    return Math.floor(sDiff / 60) + "m";
  } else if (sDiff / (60 * 60 * 24) < 1) {
    return Math.floor(sDiff / (60 * 60)) + "h";
  } else if (sDiff / (60 * 60 * 24 * 7) < 1) {
    return Math.floor(sDiff / (60 * 60 * 24)) + "d";
  }

  //If post is more than a week old, display full date
  const day = d1.getDate();
  const month = d1.getMonth() + 1
  const year = d1.getFullYear()
  const fullDateString = day + '/' + month + '/' + year;
  return fullDateString
}
