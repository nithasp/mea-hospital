import { finalize, Subject, takeUntil } from "rxjs";

import { AfterViewInit, Component, Input, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import {
	CorpCatalogPrescriptionRouteActionForm,
	CorpCatalogPrescriptionRouteActionFormModel,
	CorpCatalogPrescriptionRouteForm,
	CorpCatalogPrescriptionRouteFormModel
} from "@shared/models/forms/corp-catalog-prescription-value.form";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { CorpCatalogPrescriptionRoutePayload } from "@shared/models/payload/corp-catalog-prescription-value-payload";
import { CorpCatalogPrescriptionRouteViewModel } from "@shared/models/view/corp-catalog-prescription-value.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CatalogMasterStateService } from "@shared/services/local-services/state/catalog-master-state.service";
import { CorpCatalogMasterWrapperService } from "@shared/services/local-services/wrapper/corp-catalog-master-wrapper.service";

@Component({
	selector: "app-route",
	templateUrl: "./route.component.html",
	styleUrls: ["./route.component.scss"]
})
export class RouteComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() module: string;

	public isLoading: boolean = false;
	public isSaved: boolean = false;
	public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public totalItems: number = 0;

	private unSub$: Subject<void> = new Subject<void>();

	private deletedItems: number[] = [];
	private deletedActions: number[] = [];
	public columns: any[] = [];
	private routeList: CorpCatalogPrescriptionRouteViewModel[];

	public form: FormGroup = this.fb.group({ route: this.fb.array([]) });

	private formService;
	public showActiveItems = new FormControl<boolean>(false);
	public resetBtnFilter = { value: false };
	public isFilterEmpty: boolean = true;
	public filterConfig: Array<IFilterConfig> = [];

	constructor(
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private corpCatalogMasterWrapperService: CorpCatalogMasterWrapperService,
		private catalogMasterStateService: CatalogMasterStateService,
		private fb: FormBuilder,
		private route: ActivatedRoute
	) {
		super();
		this.formService = new FormService(this.translocoService, this.utilityService);
	}

	ngOnInit(): void {
		this.route.queryParams.pipe(this.pickUntil()).subscribe(params => {
			this.module = params["module"];
		});

		this.catalogMasterStateService._isValidationTriggered$.pipe(takeUntil(this.unSub$)).subscribe((value: boolean) => {
			if (value) {
				this.form.markAllAsTouched();

				const isFormValid = this.form.valid;

				if (!isFormValid) this.utilityService.scrollToError();

				this.catalogMasterStateService.setFormValid(isFormValid);
			}
		});

		this.catalogMasterStateService._isSaveTriggered$.pipe(takeUntil(this.unSub$)).subscribe((value: boolean) => {
			if (value) {
				const isFormValid = this.form.valid;

				if (isFormValid) this.saveAction();
			}
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.setFilterConfig();
			this.loadRouteList();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadRouteList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadRouteList();
	}

	public addRow() {
		this.form.markAllAsTouched();

		let formData = this.fb.group<CorpCatalogPrescriptionRouteForm>(new CorpCatalogPrescriptionRouteForm());

		const actionForm = formData.get("action_list") as FormArray;

		actionForm.push(
			this.fb.group<CorpCatalogPrescriptionRouteActionForm>(new CorpCatalogPrescriptionRouteActionForm())
		);

		this.rowsData.push(formData);
	}

	public removeRow(index: number, routeId: number) {
		this.rowsData.markAsDirty();
		this.rowsData.removeAt(index);
		if (routeId) this.deletedItems.push(routeId);
	}

	get rowsData(): FormArray {
		return this.form.get("route") as FormArray;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	public addAction(index: number) {
		const actionForm = this.rowsData.controls[index].get("action_list") as FormArray;

		actionForm.push(
			this.fb.group<CorpCatalogPrescriptionRouteActionForm>(new CorpCatalogPrescriptionRouteActionForm())
		);
	}

	public removeActionRow(routeIndex: number, actionIndex: number, actionID: number) {
		const actionForm = this.rowsData.controls[routeIndex].get("action_list") as FormArray;

		actionForm.removeAt(actionIndex);

		if (actionID) this.deletedActions.push(actionID);
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("route", {}, "corpCatalogMaster"),
				valueFieldPath: ["route_name"],
				fieldId: "route_name",
				class: "align-top",
				width: "20%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("route_th", {}, "corpCatalogMaster"),
				valueFieldPath: ["route_name_local"],
				fieldId: "route_name_local",
				class: "align-top",
				width: "20%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "corpCatalogMaster"),
				valueFieldPath: ["action_name"],
				fieldId: "action_name",
				class: "align-top",
				width: "20%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("action_th", {}, "corpCatalogMaster"),
				valueFieldPath: ["action_name_local"],
				fieldId: "action_name_local",
				class: "align-top",
				width: "20%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("action_status", {}, "corpCatalogMaster"),
				valueFieldPath: ["action_is_active"],
				fieldId: "action_is_active",
				class: "align-top",
				width: "6rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("route_status", {}, "corpCatalogMaster"),
				valueFieldPath: ["is_active"],
				fieldId: "is_active",
				class: "align-top",
				width: "6rem"
			}
		];
	}

	public setFilterConfig() {
		this.filterConfig = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					isMultiple: true,
					hasPlaceholder: true,
					showCheckbox: true,
					items: [
						{
							id: "route_name",
							displayValue$: this.translocoService.selectTranslate("route", {}, "corpCatalogMaster"),
							value: "route_name"
						},
						{
							id: "route_name_local",
							displayValue$: this.translocoService.selectTranslate("route_th", {}, "corpCatalogMaster"),
							value: "route_name_local"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	public handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadRouteList();
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	public pageFilterReset(filterData: IFilterData) {
		this.resetBtnFilter = { value: true };
		this.showActiveItems.setValue(null);
		const defaultKeys = {
			page_no: this.pageConfig.page_no,
			page_size: this.pageConfig.page_size,
			sort_as: this.pageConfig.sort_as,
			sort_on: this.pageConfig.sort_on,
			module: this.pageConfig.module
		};
		this.pageConfig = defaultKeys;
	}

	public showActiveItemToggle() {
		if (this.showActiveItems.value) {
			this.pageConfig.is_active = 1;
		} else {
			delete this.pageConfig.is_active;
		}
		this.loadRouteList();
	}

	public hasChanges() {
		return this.rowsData.pristine ?? this.formService.justCompareValues(this.formValues);
	}

	public loadRouteList() {
		this.isLoading = true;

		this.corpCatalogMasterWrapperService
			.getRoutes(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.routeList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;

					this.form = this.fb.group({ route: this.fb.array([]) });

					this.routeList.forEach((row: CorpCatalogPrescriptionRouteViewModel) => {
						this.corpCatalogMasterWrapperService
							.getActions(row.id)
							.pipe(this.pickFirstOrUntil())
							.subscribe({
								next: actionResponse => {
									row.action_list = [];

									const mappedData = CorpCatalogPrescriptionRouteFormModel.mapFromViewModel(row);

									let formData = this.fb.group<CorpCatalogPrescriptionRouteForm>(
										new CorpCatalogPrescriptionRouteForm()
									);

									formData.patchValue(mappedData);

									const actionForm = formData.get("action_list") as FormArray;

									if (actionResponse.content.length == 0) {
										let formData = this.fb.group<CorpCatalogPrescriptionRouteActionForm>(
											new CorpCatalogPrescriptionRouteActionForm()
										);

										actionForm.push(formData);
									} else {
										for (const subC of actionResponse.content) {
											const mappedData = CorpCatalogPrescriptionRouteActionFormModel.mapFromViewModel(subC);

											let formData = this.fb.group<CorpCatalogPrescriptionRouteActionForm>(
												new CorpCatalogPrescriptionRouteActionForm()
											);

											formData.patchValue(mappedData);

											actionForm.push(formData);
										}
									}

									this.rowsData.push(formData);

									this.formService.setInitialFormValue(this.formValues);
								},
								error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
							});
					});
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private deleteRoute() {
		if (this.deletedItems.length > 0) {
			this.corpCatalogMasterWrapperService
				.deleteRoute("route", this.deletedItems)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
				});
		}
	}

	private deleteAction() {
		if (this.deletedActions.length > 0) {
			this.corpCatalogMasterWrapperService
				.deleteRoute("route_action", this.deletedActions)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
				});
		}
	}

	private saveAction() {
		const payload: CorpCatalogPrescriptionRoutePayload[] = [];

		if (this.hasChanges()) {
			this.catalogMasterStateService.goBactToList();
			return;
		}

		this.isSaved = false;

		this.formValues?.forEach((row: CorpCatalogPrescriptionRouteFormModel) => {
			payload.push(CorpCatalogPrescriptionRoutePayload.mapFromFormModel(row as CorpCatalogPrescriptionRouteFormModel));
		});

		this.deleteRoute();

		this.deleteAction();

		this.corpCatalogMasterWrapperService
			.saveRoutes(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => this.loadRouteList())
			)
			.subscribe({
				next: response => {
					this.isSaved = true;

					this.catalogMasterStateService.goBactToList();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	override ngOnDestroy() {
		this.catalogMasterStateService.resetState();
		this.unSub$.next();
		this.unSub$.complete();
	}
}
