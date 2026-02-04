import { useState, useCallback } from 'react';
import type { TablePaginationConfig } from 'antd/es/table';

interface UsePaginationReturn {
  page: number;
  pageSize: number;
  handlePageChange: (page: number, pageSize: number) => void;
  resetPagination: () => void;
  getAntdPagination: (options: {
    total: number;
    page: number;
    limit: number;
  }) => TablePaginationConfig;
}

export const usePagination = (
  initialPage: number = 1,
  initialPageSize: number = 20
): UsePaginationReturn => {
  const [page, setPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const handlePageChange = useCallback((newPage: number, newPageSize: number) => {
    setPage(newPage);
    if (newPageSize !== pageSize) {
      setPageSize(newPageSize);
      setPage(1); // Reset to first page when page size changes
    }
  }, [pageSize]);

  const resetPagination = useCallback(() => {
    setPage(initialPage);
    setPageSize(initialPageSize);
  }, [initialPage, initialPageSize]);

  const getAntdPagination = useCallback(
    (options: { total: number; page: number; limit: number }): TablePaginationConfig => ({
      current: options.page,
      pageSize: options.limit,
      total: options.total,
      showSizeChanger: true,
      showQuickJumper: true,
      showTotal: (total, range) => `${range[0]}-${range[1]} của ${total} mục`,
      pageSizeOptions: ['10', '20', '50', '100'],
      onChange: handlePageChange, // Fix: Hook up the change handler
    }),
    [handlePageChange]
  );

  return {
    page,
    pageSize,
    handlePageChange,
    resetPagination,
    getAntdPagination,
  };
};

export default usePagination;
