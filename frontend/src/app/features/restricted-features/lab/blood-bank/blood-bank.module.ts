import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { TranslocoModule } from "@jsverse/transloco";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { InnerSideMenuComponent } from "@shared/components/wrapper/inner-side-menu/inner-side-menu.component";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { LabBloodReservedHttpService } from "@shared/services/local-services/http/lab-blood-reserved-http.service";
import { LabBloodReservedWrapperService } from "@shared/services/local-services/wrapper/lab-blood-reserved-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";

import { BloodBankLayoutComponent } from "./blood-bank-layout/blood-bank-layout.component";
import { AlertDialogComponent } from "./shared/alert-dialog/alert-dialog.component";
import { BloodDisposeComponent } from "./shared/blood-dispose/blood-dispose.component";
import { BloodBankRoutingModule } from "./blood-bank-routing.module";

@NgModule({
	declarations: [BloodBankLayoutComponent, AlertDialogComponent, BloodDisposeComponent],
	providers: [LabBloodReservedWrapperService, LabBloodReservedHttpService],
	imports: [
		CommonModule,
		BloodBankRoutingModule,
		PageLayoutsModule,
		HeaderModule,
		PageModule,
		TranslocoModule,
		ReactiveFormsModule,
		BreadcrumbV2Component,
		TabLinksModule,
		InnerSideMenuComponent,
		DialogComponent,
		UpdateAtInfoV2Component,
		ButtonComponent,
		IconComponent,
		PopoverModule,
		SelectComponent,
		InputTextComponent,
		InputDateComponent,
		InputTextareaComponent,
		PersonComponent
	]
})
export class BloodBankModule {}
