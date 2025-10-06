import React from 'react';

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
    if (totalPages <= 1) return null;

    const handlePrev = () => {
        if (currentPage > 1) onPageChange(currentPage - 1);
    };

    const handleNext = () => {
        if (currentPage < totalPages) onPageChange(currentPage + 1);
    };

    const renderPages = () => {
        const pages = [];
        for (let i = 1; i <= totalPages; i++) {
            pages.push(
                <button
                    key={i}
                    onClick={() => onPageChange(i)}
                    disabled={i === currentPage}
                    style={{
                        margin: '0 4px',
                        fontWeight: i === currentPage ? 'bold' : 'normal',
                        background: i === currentPage ? '#eee' : 'white',
                        border: '1px solid #ccc',
                        padding: '4px 8px',
                        cursor: i === currentPage ? 'default' : 'pointer'
                    }}
                >
                    {i}
                </button>
            );
        }
        return pages;
    };

    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '16px 0' }}>
            <button onClick={handlePrev} disabled={currentPage === 1}>
                Prev
            </button>
            {renderPages()}
            <button onClick={handleNext} disabled={currentPage === totalPages}>
                Next
            </button>
        </div>
    );
};

export default Pagination;