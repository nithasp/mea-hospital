import { CommonModule } from "@angular/common";
import { Component, ElementRef, Input, OnInit, ViewChild } from "@angular/core";
import { MatChipsModule } from "@angular/material/chips";
import { MatTooltipModule } from "@angular/material/tooltip";

@Component({
	selector: "app-chip-tag",
	templateUrl: "./chip-tag.component.html",
	styleUrls: ["./chip-tag.component.scss"],
	standalone: true,
	imports: [CommonModule, MatChipsModule, MatTooltipModule]
})
export class ChipTagComponent implements OnInit {
	@Input() chipText: string = "";

	@ViewChild("chip", { static: true }) chip: ElementRef;

	constructor() {}
	ngOnInit(): void {
		setTimeout(() => {
			this.checkOverflow();
		});
	}

	checkOverflow() {
		if (this.chip && this.chip.nativeElement) {
			console.log(this.isTextOverflowing(this.chipText));
		} else {
			console.log("Chip element not found!");
		}
	}

	isTextOverflowing(text: string): boolean {
		const chipNativeElement = this.chip.nativeElement;
		return chipNativeElement.scrollWidth > chipNativeElement.clientWidth;
	}
}
