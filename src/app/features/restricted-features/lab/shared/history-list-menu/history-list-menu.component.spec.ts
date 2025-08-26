import { ComponentFixture, TestBed } from "@angular/core/testing";

import { HistoryListMenuComponent } from "./history-list-menu.component";

describe("HistoryListMenuComponent", () => {
	let component: HistoryListMenuComponent;
	let fixture: ComponentFixture<HistoryListMenuComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [HistoryListMenuComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(HistoryListMenuComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
