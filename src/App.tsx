import { useEffect, useRef, useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { OverlayPanel } from 'primereact/overlaypanel';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';

type Artwork = {
  id: number;
  title: string;
  place_of_origin: string;
  artist_display: string;
  inscriptions: string;
  date_start: number;
  date_end: number;
};

type ApiResponse = {
  data: Artwork[];
  pagination: {
    total: number;
  };
};

const ROWS_PER_PAGE = 12;


export default function App() {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [pageSelection, setPageSelection] = useState<Artwork[]>([]);

  const overlayRef = useRef<OverlayPanel>(null);
  const [selectCount, setSelectCount] = useState('');

   useEffect(() => {
    fetchArtworks(page + 1);
  }, [page]);

  const fetchArtworks = async (pageNumber: number) => {
    try {
      setLoading(true);
      const res = await fetch(
        `https://api.artic.edu/api/v1/artworks?page=${pageNumber}&limit=${ROWS_PER_PAGE}`
      );

      const json: ApiResponse = await res.json();

      setArtworks(json.data);
       setTotalRecords(json.pagination.total);

    } catch (error) {
      console.error('Error fetching artworks', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const selectedOnPage = artworks.filter(art =>
      selectedIds.has(art.id)
    );
    setPageSelection(selectedOnPage);
  },
   [
    artworks, selectedIds
   ]
  );


  const handleSelectionChange = (e: any) => {
    const selectedRows = e.value as Artwork[];
    const selectedRowIds = new Set(selectedRows.map(r => r.id));

    setSelectedIds(prev => {
      const updated = new Set(prev);

      artworks.forEach(row => updated.delete(row.id));

      selectedRowIds.forEach(id => updated.add(id));

      return updated;
    });

    setPageSelection(selectedRows);
  };

 
  const applyCustomSelection = () => {
    const count = Number(selectCount);
    if (!count || count <= 0) return;

    const rowsToSelect = artworks.slice(0, Math.min(count, artworks.length));
    const ids = rowsToSelect.map(row => row.id);

    setSelectedIds(prev => {
      const updated = new Set(prev);
      ids.forEach(id => updated.add(id));
      return updated;
    });

    setPageSelection(rowsToSelect);
    setSelectCount('');
    overlayRef.current?.hide();
  };


  return (
 <div style={{ padding: '32px' }}>
      <h2>Art Institute of Chicago – Artworks</h2>

      <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
        <Button
          label="Custom Select"
          icon="pi pi-filter"
          onClick={(e) => overlayRef.current?.toggle(e)}
        />

        <div style={{ fontWeight: 600 }}>
          Selected Rows: {selectedIds.size}
        </div>
      </div>

      <OverlayPanel ref={overlayRef}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <InputText
            value={selectCount}
            onChange={(e) => setSelectCount(e.target.value)}
            placeholder="Number of rows"
          />
          <Button label="Apply" onClick={applyCustomSelection} />
        </div>
      </OverlayPanel>

      <DataTable
        value={artworks}
        loading={loading}
        paginator
        lazy
        rows={ROWS_PER_PAGE}
        totalRecords={totalRecords}
        first={page * ROWS_PER_PAGE}
        onPage={(e) => setPage(e.page ?? 0)}
        dataKey="id"
        selection={pageSelection}
        onSelectionChange={handleSelectionChange}
        selectionMode="checkbox"
      >
        <Column selectionMode="multiple" headerStyle={{ width: '48px' }} />
        <Column field="title" header="Title" />
        <Column field="place_of_origin" header="Origin" />
        <Column field="artist_display" header="Artist" />
        <Column field="inscriptions" header="Inscriptions" />
        <Column field="date_start" header="Start Year" />
        <Column field="date_end" header="End Year" />
      </DataTable>
    </div>
  );
}