import jsbarcode from "jsbarcode";

import { CommonModule } from "@angular/common";
import { AfterViewInit, Component, ElementRef, Input, OnChanges, Renderer2, ViewChild } from "@angular/core";
import { BarcodeFormat } from "@ui/barcode/barcode.type";

@Component({
	selector: "app-barcode",
	standalone: true,
	imports: [CommonModule],
	templateUrl: "./barcode.component.html",
	styleUrls: ["./barcode.component.scss"]
})
export class BarcodeComponent implements AfterViewInit, OnChanges {
	@Input() elementType: "svg" | "img" | "canvas" = "svg";
	@Input() cssClass = "barcode";

	@Input() format: BarcodeFormat = "CODE128";
	@Input() lineColor = "#000000";
	@Input() width = 2;
	@Input() height = 100;
	@Input() displayValue = false;
	@Input() fontOptions = "";
	@Input() font = "monospace";
	@Input() textAlign = "center";
	@Input() textPosition = "bottom";
	@Input() textMargin = 2;
	@Input() fontSize = 20;
	@Input() background = "#ffffff";
	@Input() margin = 8;
	@Input() marginTop = 8;
	@Input() marginBottom = 8;
	@Input() marginLeft = 8;
	@Input() marginRight = 8;
	@Input() value = "";
	@Input() valid: () => boolean = () => true;
	@ViewChild("bcElement") bcElement!: ElementRef;

	get options(): any {
		return {
			format: this.format,
			lineColor: this.lineColor,
			width: this.width,
			height: this.height,
			displayValue: this.displayValue,
			fontOptions: this.fontOptions,
			font: this.font,
			textAlign: this.textAlign,
			textPosition: this.textPosition,
			textMargin: this.textMargin,
			fontSize: this.fontSize,
			background: this.background,
			margin: this.margin,
			marginTop: this.marginTop,
			marginBottom: this.marginBottom,
			marginLeft: this.marginLeft,
			marginRight: this.marginRight,
			valid: this.valid
		};
	}

	constructor(private renderer: Renderer2) {}

	ngAfterViewInit(): void {
		this.createBarcode();
	}

	ngOnChanges(): void {
		if (this.bcElement) {
			this.createBarcode();
		}
	}

	createBarcode(): void {
		if (!this.value) {
			return;
		}
		let element: Element;
		switch (this.elementType) {
			case "img":
				element = this.renderer.createElement("img");
				break;
			case "canvas":
				element = this.renderer.createElement("canvas");
				break;
			case "svg":
			default:
				element = this.renderer.createElement("svg", "svg");
		}

		jsbarcode(element, this.value, this.options);

		for (const node of this.bcElement.nativeElement.childNodes) {
			this.renderer.removeChild(this.bcElement.nativeElement, node);
		}
		this.renderer.appendChild(this.bcElement.nativeElement, element);
	}
}
