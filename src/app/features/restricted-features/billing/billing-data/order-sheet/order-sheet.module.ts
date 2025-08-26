import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";

import { PatientReviewComponent } from "@shared/components/feature/patient-review/patient-review.component";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { IconComponent } from "@ui/icon/icon.component";
import { DragDropModule } from "@angular/cdk/drag-drop";
import { ExpandMenuDirective } from "@shared/directives/expand-menu.directive";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { OrderSheetLayoutComponent } from "./order-sheet-layout/order-sheet-layout.component";
import { OrderSheetSidenavComponent } from "./order-sheet-sidenav/order-sheet-sidenav.component";
import { OrderSheetRoutingModule } from "./order-sheet-routing.module";

@NgModule({
	declarations: [OrderSheetLayoutComponent, OrderSheetSidenavComponent],
	imports: [
		CommonModule,
		OrderSheetRoutingModule,
		PatientReviewComponent,
		DragDropModule,
		IconComponent,
		ExpandMenuDirective,
		TranslocoModule
	],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "ipd" },
		OpdWrapperService,
		OpdHttpService,
		StaffWrapperService,
		StaffHttpService
	]
})
export class OrderSheetModule {}
