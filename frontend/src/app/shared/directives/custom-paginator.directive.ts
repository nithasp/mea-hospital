import { Directive, ElementRef, Input, OnChanges, Renderer2, SimpleChanges } from "@angular/core";

@Directive({
	selector: "[appCustomPaginator]",
	standalone: true
})
export class CustomPaginatorDirective implements OnChanges {
	@Input() itemCount: number;
	@Input() isResultItemCountVisible: boolean;

	constructor(private elementRef: ElementRef, private renderer2: Renderer2) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["itemCount"] && this.isResultItemCountVisible) this.createAndUpdateElement();
	}

	private createAndUpdateElement() {
		const resultItemCountElement = this.elementRef.nativeElement.querySelector(".result-item-count-div");
		const textContent = `Result Item count: ${this.itemCount !== undefined ? this.itemCount : "-"}`;
		resultItemCountElement
			? (resultItemCountElement.textContent = textContent)
			: (() => {
					const resultItemCountElement = this.renderer2.createElement("div");
					this.renderer2.addClass(resultItemCountElement, "result-item-count-div");
					const childDiv = this.renderer2.createElement("div");
					this.renderer2.addClass(childDiv, "mat-mdc-paginator-page-size-label");
					this.renderer2.appendChild(childDiv, this.renderer2.createText(textContent));
					this.renderer2.appendChild(resultItemCountElement, childDiv);
					const paginatorRangeActionsElement = this.elementRef.nativeElement.querySelector(
						".mat-mdc-paginator-range-actions"
					);
					this.renderer2.insertBefore(
						paginatorRangeActionsElement.parentNode,
						resultItemCountElement,
						paginatorRangeActionsElement
					);
			  })();
	}
}
