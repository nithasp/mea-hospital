import { Injectable } from "@angular/core";
import { DomSanitizer } from "@angular/platform-browser";

@Injectable({
	providedIn: "root"
})
export class PrintLabXrayService {
	constructor(private sanitizer: DomSanitizer) {}

	public convertBase64ToBlobUrl(pdfBase64: string): any {
		const byteCharacters = atob(pdfBase64);
		const byteNumbers = new Array(byteCharacters.length);
		for (let i = 0; i < byteCharacters.length; i++) {
			byteNumbers[i] = byteCharacters.charCodeAt(i);
		}
		const byteArray = new Uint8Array(byteNumbers);
		const blob = new Blob([byteArray], { type: "application/pdf" });
		const blobUrl = URL.createObjectURL(blob);
		return this.sanitizer.bypassSecurityTrustResourceUrl(blobUrl + "#navpanes=0&view=FitH");
	}
}
