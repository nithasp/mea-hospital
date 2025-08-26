import { Component, Input } from "@angular/core";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { BarcodeComponent } from "@ui/barcode/barcode.component";

@Component({
	selector: "app-lab-sticker",
	standalone: true,
	imports: [BarcodeComponent, CommonDatePipe],
	templateUrl: "./lab-sticker.component.html",
	styleUrl: "./lab-sticker.component.scss"
})
export class LabStickerComponent {
	@Input() specimen: any;
}
