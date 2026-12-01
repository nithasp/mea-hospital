import {
	AfterViewInit,
	ChangeDetectorRef,
	Directive,
	ElementRef,
	EventEmitter,
	Output,
	Renderer2
} from "@angular/core";

@Directive({
	selector: "[appAddCheckboxToTable]"
})
export class AddCheckboxToTableDirective implements AfterViewInit {
	@Output() checkboxChange = new EventEmitter<{ row: Element; checked: boolean }>();

	constructor(private el: ElementRef, private renderer: Renderer2, private cdRef: ChangeDetectorRef) {}

	ngAfterViewInit() {
		this.cdRef.detectChanges();
		setTimeout(() => {
			this.addCheckboxesToRows();
			this.addChildRows();
		}, 1000);
	}

	private addCheckboxesToRows() {
		const rows = this.el.nativeElement.querySelectorAll("tr");
		rows.forEach((row: Element) => {
			const checkboxCell = this.renderer.createElement("td");
			const checkbox = this.renderer.createElement("input");
			this.renderer.setProperty(checkbox, "type", "checkbox");
			this.renderer.appendChild(checkboxCell, checkbox);
			this.renderer.appendChild(row, checkboxCell);
		});
	}

	private addChildRows() {
		const rows = this.el.nativeElement.querySelectorAll("tr");
		rows.forEach((row: Element) => {
			const childRow = this.renderer.createElement("tr");
			const childCell = this.renderer.createElement("td");
			this.renderer.setAttribute(childCell, "colspan", "100%");
			this.renderer.appendChild(childRow, childCell);
			this.renderer.appendChild(row.parentNode, childRow);
		});
	}
}
