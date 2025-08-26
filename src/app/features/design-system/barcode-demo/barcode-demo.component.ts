import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { BarcodeComponent } from "@ui/barcode/barcode.component";

@Component({
	selector: "app-barcode-demo",
	standalone: true,
	imports: [CommonModule, BarcodeComponent],
	templateUrl: "./barcode-demo.component.html",
	styleUrls: ["./barcode-demo.component.scss"]
})
export class BarcodeDemoComponent {}
