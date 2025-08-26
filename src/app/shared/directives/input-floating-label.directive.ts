import { AfterViewInit, Directive, ElementRef, Input, Renderer2 } from "@angular/core";

@Directive({
	selector: "[appInputFloatingLabel]",
	standalone: true
})
export class InputFloatingLabelDirective implements AfterViewInit {
	@Input() float: boolean;

	constructor(private el: ElementRef, private renderer: Renderer2) {}

	ngAfterViewInit(): void {
		const inputElements: NodeListOf<HTMLInputElement> = this.el.nativeElement.querySelectorAll("input");
		const labelElement: HTMLLabelElement = this.el.nativeElement.querySelector("label");

		if (labelElement) {
			if (this.float) {
				this.renderer.addClass(labelElement, "floating");
				this.renderer.addClass(this.el.nativeElement, "floating");

				return;
			}

			const placeholders = new Map<HTMLInputElement, string>();

			inputElements.forEach(inputElement => {
				placeholders.set(inputElement, inputElement.placeholder);
				this.renderer.setAttribute(inputElement, "placeholder", "");

				this.renderer.listen(inputElement, "focus", () => {
					this.renderer.addClass(labelElement, "floating");
					this.renderer.addClass(this.el.nativeElement, "floating");

					inputElements.forEach(input => {
						this.renderer.setAttribute(input, "placeholder", placeholders.get(input) || "");
					});
				});

				this.renderer.listen(inputElement, "blur", () => {
					setTimeout(() => {
						if (!Array.from(inputElements).some(input => input === document.activeElement)) {
							if (!Array.from(inputElements).some(input => input.value)) {
								this.renderer.removeClass(labelElement, "floating");
								this.renderer.removeClass(this.el.nativeElement, "floating");

								inputElements.forEach(input => {
									this.renderer.setAttribute(input, "placeholder", "");
								});
							}

							// inputElements.forEach(input => {
							// 	this.renderer.setAttribute(input, "placeholder", "");
							// });
						}
					}, 0);
				});

				// Initial state check
				if (inputElement.value) {
					this.renderer.addClass(labelElement, "floating");
					this.renderer.addClass(this.el.nativeElement, "floating");
				}
			});
		}
	}
}
