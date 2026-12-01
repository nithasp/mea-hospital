import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatRippleModule } from "@angular/material/core";
import { MatTabsModule } from "@angular/material/tabs";
import { RouterModule } from "@angular/router";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { IconComponent } from "@ui/icon/icon.component";

import { TabLinkComponent } from "./tab-link/tab-link.component";
import { TabLinkV2Component } from "./tab-link-v2/tab-link-v2.component";
import { TabLinksComponent } from "./tab-links.component";

@NgModule({
	declarations: [TabLinksComponent, TabLinkComponent, TabLinkV2Component],
	imports: [CommonModule, RouterModule, MatRippleModule, MatTabsModule, ChipSetComponent, IconComponent],
	exports: [TabLinksComponent, TabLinkComponent, TabLinkV2Component]
})
export class TabLinksModule {}
