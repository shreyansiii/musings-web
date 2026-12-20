// Button text for a piece, based on what kind of content it is
export function actionLabel(contentType?: string | null): string {
  switch ((contentType ?? "").toLowerCase()) {
    case "video":
      return "Watch";
    case "photo_essay":
      return "View";
    case "audio":
      return "Listen";
    default:
      return "Read"; // article, poem, anything else
  }
}
