import { Directive, HostBinding, HostListener, Input, OnInit } from "@angular/core";

@Directive({
	selector: "[appExpandMenu]",
	standalone: true
})
export class ExpandMenuDirective implements OnInit {
	@Input() defaultOpen!: boolean;
	@Input() expandDisabled = false;
	@HostBinding("class.active") isOpen!: boolean;

	ngOnInit(): void {
		this.isOpen = this.defaultOpen;
	}

	@HostListener("click", ["$event"])
	onClick() {
		if (!this.expandDisabled) {
			this.isOpen = !this.isOpen;
		}
	}
}
