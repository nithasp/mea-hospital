import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, Output, ViewChild } from "@angular/core";
import { MatDrawerMode, MatSidenav, MatSidenavModule } from "@angular/material/sidenav";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";

@Component({
	selector: "app-drawer",
	standalone: true,
	imports: [CommonModule, MatSidenavModule, ButtonComponent, IconComponent],
	templateUrl: "./drawer.component.html",
	styleUrls: ["./drawer.component.scss"]
})
export class DrawerComponent extends BaseUiComponent {
	@ViewChild("drawer") public drawer: MatSidenav;

	@Input() position: "start" | "end" = "end";
	@Input() mode: MatDrawerMode = "over";
	@Input() isBackdrop: boolean = true;
	@Input() isDrawerHeader: boolean = true;
	@Input() isAutoFocus: boolean = true;
	@Input() contentClass: string = "";

	@Output() closed = new EventEmitter<void>();

	toggle() {
		this.drawer.toggle();
	}

	close() {
		this.drawer.close();
	}

	drawerClosed() {
		this.closed.emit();
	}
}
