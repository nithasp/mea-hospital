import { CommonModule } from "@angular/common";
import { AfterViewInit, ChangeDetectionStrategy, Component, OnInit, signal, WritableSignal } from "@angular/core";
import { TranslocoModule } from "@jsverse/transloco";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { getDefaultErrorHandlerConfig } from "@shared/functions";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { RegistrationEmployeeWrapperService } from "@shared/services/local-services/wrapper/registration-employee-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { PatientDetailHelper } from "./patient-detail-helper";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { ActivatedRoute, RouterModule } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { finalize } from "rxjs";
import {
	RegistrationEmployeeDetailFamilyViewModel,
	RegistrationEmployeeDetailViewModel
} from "@shared/models/view/registration-employee-detail.view";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { CardComponent } from "@ui/cards/card/card.component";

@Component({
	selector: "app-patient-detail",
	templateUrl: "./patient-detail.component.html",
	styleUrls: ["./patient-detail.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		RouterModule,
		TranslocoModule,
		ErrorHandlerComponent,
		ButtonComponent,
		IconComponent,
		GenericTableModule,
		BlockInfoComponent,
		LoaderContentComponent,
		IsEmptyPipe,
		CardComponent
	],
	providers: [PatientDetailHelper],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientDetailComponent extends BaseComponent implements OnInit, AfterViewInit {
	protected isLoading: WritableSignal<boolean> = signal(true);
	protected employeeDetail: WritableSignal<RegistrationEmployeeDetailViewModel | null> = signal(null);
	protected columns: WritableSignal<Array<ITableColumn<RegistrationEmployeeDetailFamilyViewModel>>> = signal([]);

	protected readonly errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.REGISTRATION_EMPLOYEE_DETAIL);

	private readonly _employeeId: string;

	constructor(
		private _registrationEmployeeWrapperService: RegistrationEmployeeWrapperService,
		private _utilityService: UtilityService,
		private _patientDetailHelper: PatientDetailHelper,
		private _activatedRoute: ActivatedRoute
	) {
		super();

		this._employeeId = this._activatedRoute.snapshot.params["employeeId"];
	}

	ngOnInit() {}

	ngAfterViewInit() {
		setTimeout(() => {
			this._setTableConfig();
			this._getDetail();
		}, TABLE_LOAD_DELAY);
	}

	protected onPageReload(): void {
		this._getDetail();
	}

	private _getDetail(): void {
		this.isLoading.set(true);

		this._registrationEmployeeWrapperService
			.getPatientDetailByEmployeeId(this._employeeId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading.set(false);
				})
			)
			.subscribe({
				next: response => {
					this.employeeDetail.set(response);
				},
				error: err => {
					this._utilityService.displayErrorSnackbarWithMessage(err.error?.data);
				}
			});
	}

	private _setTableConfig() {
		this.columns.set(this._patientDetailHelper.getTableColumnHeaders());
	}
}
