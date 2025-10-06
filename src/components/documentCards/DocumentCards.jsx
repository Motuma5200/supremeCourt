import React from 'react';

const DocumentCards = ({ documents }) => {
    return (
        <div className="document-cards">
            {documents && documents.length > 0 ? (
                documents.map((doc) => (
                    <div key={doc.id} className="document-card">
                        <h3>{doc.title}</h3>
                        <p>{doc.description}</p>
                        <a href={doc.link} target="_blank" rel="noopener noreferrer">
                            View Document
                        </a>
                    </div>
                ))
            ) : (
                <p>No documents available.</p>
            )}
        </div>
    );
};

export default DocumentCards;