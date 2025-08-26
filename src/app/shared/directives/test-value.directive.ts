import { Directive, ElementRef, HostListener } from "@angular/core";

@Directive({
	selector: "[testValue]",
	standalone: true
})
export class TestValueDirective {
	constructor(private el: ElementRef) {}

	@HostListener("input", ["$event.target.value"])
	onInput(value: any) {
		this.el.nativeElement.setAttribute("data-test-value", value);
	}

  ngOnInit() {
    const initialValue = this.el.nativeElement.value;
    if (initialValue) {
      this.el.nativeElement.setAttribute('data-test-value', initialValue);
    }
  }
}
