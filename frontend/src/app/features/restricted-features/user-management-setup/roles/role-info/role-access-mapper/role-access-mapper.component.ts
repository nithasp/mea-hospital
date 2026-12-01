import { EMPTY, Observable, switchMap, tap } from "rxjs";

import {
	AfterViewInit,
	ChangeDetectorRef,
	Component,
	Input,
	OnChanges,
	OnInit,
	SimpleChanges,
	TemplateRef,
	ViewChild
} from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { OperationalAreaViewModel, SubOperationalAreaViewModel } from "@shared/models/view/operational-area-view.model";
import { RoleViewModel } from "@shared/models/view/role.view";
import { OperationalAreaAccessWrapperService } from "@shared/services/local-services/wrapper/operational-area-access-wrapper.service";
import { RoleWrapperService } from "@shared/services/local-services/wrapper/role-wrapper.service";
import { ITableCellTemplate, ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { PageEvent } from "@angular/material/paginator";

@Component({
	selector: "app-role-access-mapper",
	templateUrl: "./role-access-mapper.component.html",
	styleUrls: ["./role-access-mapper.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "userManagementSetup" }]
})
export class RoleAccessMapperComponent extends BaseComponent implements AfterViewInit, OnInit, OnChanges {
	@ViewChild("mapAccessHeaderTemplate")
	mapAccessHeaderTemplate: TemplateRef<any>;
	@ViewChild("readAccessTemplate") readAccessTemplate: TemplateRef<any>;
	@ViewChild("writeAccessTemplate") writeAccessTemplate: TemplateRef<any>;

	@Input() isCheckboxDisabled: boolean = false;

	@Input() roleDetails: RoleViewModel | null = null;
	@Input() isEditMode: boolean = false;

	roleAccessCount: number | null = null;
	headerCellTemplate: ITableCellTemplate;

	mapAccessColumns: ITableColumn<OperationalAreaViewModel>[] = [];
	oaList: OperationalAreaViewModel[] = [];
	attachedOAList: SubOperationalAreaViewModel[] = [];

	isMapAccessLoading = true;

  public pageConfig: ICommonFilters = {
    q: { pageSize: DEFAULT_PAGE_SIZE },
    page: 1,
    sortField: 'PriorityLevel',
    sortType: 'asc'
  };

  public totalItems$: Observable<number>;
	public totalItems: number = 0;

	constructor(
		private changeDetectorRef: ChangeDetectorRef,
		private translocoService: TranslocoService,
		private operationalAreaAccessWrapperService: OperationalAreaAccessWrapperService,
		private roleWrapperService: RoleWrapperService
	) {
		super();
	}

	ngOnInit(): void {
		this.loadOperationalAreaDetails();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["roleDetails"] && !!changes["roleDetails"].currentValue) {
			this.attachedOAList = (changes["roleDetails"].currentValue as RoleViewModel).attachedOAs;
			this.mapAttachedTileToList();
			this.oaList.forEach(oa => {
				this.setOASelectionState(oa);
			});
		}
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setMapAccessRoleTable();
		}, TABLE_LOAD_DELAY);
		this.changeDetectorRef.detectChanges();
	}

  public pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
    this.loadOperationalAreaDetails();
	}

	loadOperationalAreaDetails() {
		this.isMapAccessLoading = true;
		this.operationalAreaAccessWrapperService
			.getOperationalArea(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
        tap(res => {
          this.totalItems$ = this.operationalAreaAccessWrapperService
						.getTotalOperationalAreaAccessCount()
						.pipe(tap(count => (this.totalItems = count)));
        }),
				switchMap(response => {
					this.oaList = response.items;
					if (!this.roleDetails) {
						this.isMapAccessLoading = false;
						return EMPTY;
					}

					return this.roleWrapperService.getRoleOperationalAreaCount([this.roleDetails]);
				})
			)
			.subscribe({
				next: oaAccessCount => {
					if (oaAccessCount?.length) {
						this.roleAccessCount = oaAccessCount[0].accessCount || 0;
					}
					this.mapAttachedTileToList();
					this.oaList.forEach(oa => {
						this.setOASelectionState(oa);
					});
					this.isMapAccessLoading = false;
				}
			});
	}

	setOASelectionState(operationalArea: OperationalAreaViewModel) {
		let readAccessCount = 0;
		let writeAccessCount = 0;
		operationalArea.tiles.forEach(tile => {
			if (tile.isReadAccess) {
				readAccessCount++;
			}
			if (tile.isWriteAccess) {
				writeAccessCount++;
			}
		});
		operationalArea.isReadAccess = operationalArea.tiles.length === readAccessCount;
		operationalArea.isReadAccessIndeterminate = readAccessCount > 0 && readAccessCount < operationalArea.tiles.length;
		operationalArea.isWriteAccess = operationalArea.tiles.length === writeAccessCount;
		operationalArea.isWriteAccessIndeterminate =
			writeAccessCount > 0 && writeAccessCount < operationalArea.tiles.length;
		this.changeDetectorRef.detectChanges();
	}

	mapAttachedTileToList() {
		this.attachedOAList.forEach(attachedOATile => {
			const oaIndex = this.oaList.findIndex(oa => oa.id === attachedOATile.oaId);
			if (oaIndex > -1) {
				this.oaList[oaIndex].tiles.forEach(mapTile => {
					if (mapTile.id === attachedOATile.id) {
						mapTile.isReadAccess = attachedOATile.isReadAccess;
						mapTile.isWriteAccess = attachedOATile.isWriteAccess;
					}
				});
			}
		});
	}

	updateOAReadAccessState(isChecked: boolean, oa: OperationalAreaViewModel) {
		oa.tiles.forEach(tile => {
			tile.isReadAccess = isChecked;
			if (!isChecked) {
				tile.isWriteAccess = false;
			}
		});
		this.setOASelectionState(oa);
	}

	updateOAWriteAccessState(isChecked: boolean, oa: OperationalAreaViewModel) {
		oa.tiles.forEach(tile => {
			tile.isWriteAccess = isChecked;
			if (isChecked) {
				tile.isReadAccess = true;
			}
		});
		this.setOASelectionState(oa);
	}

	updateTileReadAccessState(checked: boolean, tile: SubOperationalAreaViewModel, oa: OperationalAreaViewModel) {
		tile.isReadAccess = checked;
		if (!checked) {
			tile.isWriteAccess = false;
		}
		this.setOASelectionState(oa);
	}

	updateTileWriteAccessState(checked: boolean, tile: SubOperationalAreaViewModel, oa: OperationalAreaViewModel) {
		tile.isWriteAccess = checked;
		if (checked) {
			tile.isReadAccess = true;
		}
		this.setOASelectionState(oa);
	}

	private setMapAccessRoleTable() {
		this.headerCellTemplate = { mapAccess: this.mapAccessHeaderTemplate };
		this.mapAccessColumns = [
			{
				columnLabel: this.translocoService.selectTranslate("Map Access for Role", {}, "userManagementSetup"),
				valueFieldPath: ["title"],
				fieldId: "mapAccess",
				width: "50%",
				sortable: false,
				showExpand: true,
				class: "title-semi-bold pl-4"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Read", {}, "userManagementSetup"),
				valueFieldPath: null,
				fieldId: "read",
				cellTemplate: this.readAccessTemplate,
				class: "align-center",
				width: "35%",
				sortable: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("Write", {}, "userManagementSetup"),
				valueFieldPath: null,
				fieldId: "write",
				cellTemplate: this.writeAccessTemplate,
				class: "align-right justify-right-th",
				width: "20%",
				sortable: false
			}
		];
	}
}
