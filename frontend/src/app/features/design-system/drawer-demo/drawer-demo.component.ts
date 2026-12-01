import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	selector: "app-drawer-demo",
	standalone: true,
	imports: [CommonModule, BlockInfoComponent, ButtonComponent, IconComponent, DrawerComponent, AvatarComponent],
	templateUrl: "./drawer-demo.component.html",
	styleUrls: ["./drawer-demo.component.scss"]
})
export class DrawerDemoComponent {
	// @ViewChild("drawer1") drawer1: DrawerComponent;

	toggleDrawer(drawer: DrawerComponent) {
		drawer.toggle();
	}
}
