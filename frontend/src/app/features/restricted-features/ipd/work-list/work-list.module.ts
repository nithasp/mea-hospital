import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { TranslocoModule } from "@jsverse/transloco";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";

import { WorkListLayoutComponent } from "./work-list-layout/work-list-layout.component";
import { WorkListComponent } from "./work-list.component";
import { WorkListRoutingModule } from "./work-list-routing.module";

@NgModule({
	declarations: [WorkListComponent, WorkListLayoutComponent],
	imports: [CommonModule, WorkListRoutingModule, TabLinksModule, TranslocoModule]
})
export class WorkListModule {}
