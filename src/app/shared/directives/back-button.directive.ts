import { Directive, HostListener } from "@angular/core";

import { NavigateStateService } from "../services/global-services/state/navigate-state.service";

@Directive({
	selector: "[appBackButton]",
	standalone: true
})
export class BackButtonDirective {
	constructor(private navigateStateService: NavigateStateService) {}

	@HostListener("click")
	onClick(): void {
		this.navigateStateService.back();
	}
}
