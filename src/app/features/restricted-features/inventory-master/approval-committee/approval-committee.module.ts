import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatDialogModule } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { MatTableModule } from "@angular/material/table";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { InventoryMasterApprovalCommitteeHttpService } from "@shared/services/local-services/http/inventory-master-approval-committee-http.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { InventoryMasterApprovalCommitteeWrapperService } from "@shared/services/local-services/wrapper/inventory-master-approval-committee-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";

import { TextInfoComponent } from "../../../../ui/text/text-info/text-info.component";
import { BasicInfoFormComponent } from "../../corporate-management/catalog-master/shared/basic-info-form/basic-info-form.component";
import { BasicInfoViewComponent } from "../../corporate-management/catalog-master/shared/basic-info-view/basic-info-view.component";

import { ApprovalCommitteeLayoutComponent } from "./approval-committee-layout/approval-committee-layout.component";
import { CommitteeMemberComponent } from "./committee-member/committee-member.component";
import { CommitteeTeamComponent } from "./committee-team/committee-team.component";
import { AddEmployeeComponent } from "./shared/add-employee/add-employee.component";
import { CreateTeamComponent } from "./shared/create-team/create-team.component";
import { SelectTeamsComponent } from "./shared/select-teams/select-teams.component";
import { ApprovalCommitteeRoutingModule } from "./approval-committee-routing.module";

@NgModule({
	declarations: [
		ApprovalCommitteeLayoutComponent,
		CommitteeTeamComponent,
		CommitteeMemberComponent,
		CreateTeamComponent,
		AddEmployeeComponent,
		SelectTeamsComponent
	],
	imports: [
		CommonModule,
		ReactiveFormsModule,
		ApprovalCommitteeRoutingModule,
		TranslocoModule,
		PageLayoutsModule,
		PageModule,
		HeaderModule,
		ErrorHandlerComponent,
		CardComponent,
		GenericTableModule,
		ButtonComponent,
		IconComponent,
		BlockInfoComponent,
		BreadcrumbV2Component,
		BasicInfoViewComponent,
		BasicInfoFormComponent,
		LoaderContentComponent,
		UpdateAtInfoV2Component,
		TabLinksModule,
		CardInnerComponent,
		PageFiltersComponent,
		DialogComponent,
		MatDialogModule,
		SelectComponent,
		InputRadioComponent,
		InputTextComponent,
		ChipSetComponent,
		MatMenuModule,
		TextInfoComponent,
		MatTableModule
	],
	providers: [
		StaffHttpService,
		StaffWrapperService,
		CompanyWrapperService,
		CompanyHttpService,
		InventoryMasterApprovalCommitteeWrapperService,
		InventoryMasterApprovalCommitteeHttpService
	]
})
export class ApprovalCommitteeModule {}
